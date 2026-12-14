import { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Target,
  PiggyBank,
  CheckCircle2,
  Calendar,
  Pencil,
  Trash2,
  Coins,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { getErrorMessage } from '../api/axios';
import { formatCurrency, formatDate, getDaysRemaining } from '../utils/formatters';
import StatCard from '../components/ui/StatCard';
import { Card } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import ProgressBar from '../components/ui/ProgressBar';
import EmptyState from '../components/ui/EmptyState';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { StatCardSkeleton } from '../components/ui/Skeleton';
import { GoalModal, ContributeModal } from '../components/goals/GoalModal';

export default function SavingsGoalsPage() {
  const { currency } = useAuth();
  const toast = useToast();

  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [contributeGoal, setContributeGoal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchGoals = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/goals');
      setGoals(data.goals || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load savings goals.'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/goals/${deleteTarget._id}`);
      toast.success('Savings goal deleted.');
      setDeleteTarget(null);
      fetchGoals();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete goal.'));
    } finally {
      setDeleting(false);
    }
  };

  const totalSaved = goals.reduce((sum, g) => sum + (g.currentAmount || 0), 0);
  const totalTarget = goals.reduce((sum, g) => sum + (g.targetAmount || 0), 0);
  const completedCount = goals.filter((g) => g.currentAmount >= g.targetAmount).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-[#64748B]">
          Plan and track dedicated funds for emergencies, travel, equipment, or a home.
        </p>
        <Button
          onClick={() => {
            setEditingGoal(null);
            setGoalModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          New Savings Goal
        </Button>
      </div>

      {/* Overview Cards */}
      {loading && goals.length === 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title="Total Saved in Goals"
            value={formatCurrency(totalSaved, currency)}
            subtitle={
              totalTarget > 0
                ? `${Math.round((totalSaved / totalTarget) * 100)}% of total targets`
                : 'No goals set'
            }
            icon={PiggyBank}
            tone="green"
            valueClassName="text-[#16A34A]"
          />
          <StatCard
            title="Combined Target"
            value={formatCurrency(totalTarget, currency)}
            subtitle={`${goals.length} total goals`}
            icon={Target}
            tone="slate"
          />
          <StatCard
            title="Completed Goals"
            value={String(completedCount)}
            subtitle={`${goals.length - completedCount} in progress`}
            icon={CheckCircle2}
            tone="green"
          />
        </div>
      )}

      {/* Goals Grid */}
      {!loading && goals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No savings goals yet"
          description="Create a goal for an Emergency Fund, New Laptop, Travel, or Home Purchase and track every contribution."
          actionLabel="Create Savings Goal"
          onAction={() => {
            setEditingGoal(null);
            setGoalModalOpen(true);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {goals.map((goal) => {
            const pct =
              goal.targetAmount > 0
                ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100))
                : 0;
            const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
            const daysLeft = getDaysRemaining(goal.targetDate);
            const isCompleted = goal.currentAmount >= goal.targetAmount;

            return (
              <Card key={goal._id} className="flex flex-col justify-between p-5 gap-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Badge variant={isCompleted ? 'success' : 'neutral'} className="mb-2">
                        {goal.category || 'Savings'}
                      </Badge>
                      <h3 className="truncate text-base font-semibold text-[#111827]">
                        {goal.name}
                      </h3>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingGoal(goal);
                          setGoalModalOpen(true);
                        }}
                        aria-label={`Edit ${goal.name}`}
                        className="rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100 hover:text-[#111827]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(goal)}
                        aria-label={`Delete ${goal.name}`}
                        className="rounded-lg p-1.5 text-[#64748B] hover:bg-red-50 hover:text-[#DC2626]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {goal.notes && (
                    <p className="mt-1.5 line-clamp-2 text-xs text-[#64748B]">{goal.notes}</p>
                  )}
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-lg font-bold text-[#111827] tabular-nums">
                      {formatCurrency(goal.currentAmount, currency)}
                    </span>
                    <span className="text-xs font-semibold text-[#16A34A] tabular-nums">
                      {pct}% complete
                    </span>
                  </div>

                  <ProgressBar value={goal.currentAmount} max={goal.targetAmount} tone="brand" height="h-2.5" />

                  <div className="flex items-center justify-between text-xs text-[#64748B] tabular-nums">
                    <span>Target: {formatCurrency(goal.targetAmount, currency)}</span>
                    <span>
                      {isCompleted ? 'Goal reached!' : `${formatCurrency(remaining, currency)} to go`}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-[#E2E8F0] pt-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
                    <Calendar className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {formatDate(goal.targetDate)}
                      {daysLeft !== null && !isCompleted && (
                        <span className="ml-1 text-[#111827] font-medium">
                          ({daysLeft >= 0 ? `${daysLeft}d left` : 'Past due'})
                        </span>
                      )}
                    </span>
                  </div>

                  {!isCompleted && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setContributeGoal(goal)}
                    >
                      <Coins className="h-3.5 w-3.5 text-[#16A34A]" />
                      Add Funds
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <GoalModal
        isOpen={goalModalOpen}
        onClose={() => {
          setGoalModalOpen(false);
          setEditingGoal(null);
        }}
        initialData={editingGoal}
        onSuccess={fetchGoals}
      />

      <ContributeModal
        isOpen={Boolean(contributeGoal)}
        onClose={() => setContributeGoal(null)}
        goal={contributeGoal}
        onSuccess={fetchGoals}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Savings Goal"
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
      />
    </div>
  );
}
