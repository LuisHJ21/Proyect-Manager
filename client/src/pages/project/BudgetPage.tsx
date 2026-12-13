import { EXPENSE_CATEGORY, formatMoney, LABELS } from '@pm/shared';
import { useQuery } from '@tanstack/react-query';
import { api, errorMessage } from '../../api/client';
import type { Expense, Indicators, Task } from '../../api/types';
import { ErrorState, Loading } from '../../components/ErrorState';
import { tasksKey } from '../../components/tasks/taskQueries';
import { RegisterTable, type Option } from '../../components/RegisterTable';
import { BudgetCategoriesSection } from '../../components/budget/BudgetCategories';
import { csvFilename, csvMoney } from '../../lib/csv';
import { useProject } from './ProjectLayout';

const options = <T extends string>(values: readonly T[], labels: Record<T, string>): Option[] =>
  values.map((value) => ({ value, label: labels[value] }));

function BudgetTotals({ projectId, currency }: { projectId: string; currency: string }) {
  const indicators = useQuery({
    queryKey: ['project', projectId, 'indicators'],
    queryFn: () => api<Indicators>(`/api/projects/${projectId}/indicators`),
  });
  if (indicators.isPending) return <Loading />;
  if (indicators.isError) return <ErrorState message={errorMessage(indicators.error)} onRetry={() => indicators.refetch()} />;
  const budget = indicators.data.budget ?? { plannedCents: 0, spentCents: 0, differenceCents: 0 };
  const overBudget = budget.differenceCents < 0;
  const stats = [
    { label: 'Planificado', value: budget.plannedCents },
    { label: 'Gastado', value: budget.spentCents },
    { label: 'Diferencia', value: budget.differenceCents, alert: overBudget },
  ];
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg border border-line bg-surface p-4">
            <p className="text-xs font-medium text-ink-soft">{stat.label}</p>
            <p className={`mt-1 text-2xl font-semibold ${stat.alert ? 'text-risk-fg' : 'text-ink'}`}>{formatMoney(stat.value, currency)}</p>
          </div>
        ))}
      </div>
      {overBudget && (
        <p role="alert" className="rounded-md bg-risk-bg px-3 py-2 text-sm text-risk-fg">
          Los gastos superan el presupuesto planificado.
        </p>
      )}
    </div>
  );
}

export function BudgetPage() {
  const { project, readOnly } = useProject();
  const currency = project.currency ?? 'USD';
  const tasks = useQuery({ queryKey: tasksKey(project.id), queryFn: () => api<Task[]>(`/api/projects/${project.id}/tasks`) });
  const taskTitle = (id: string | null) => (id ? (tasks.data?.find((t) => t.id === id)?.title ?? '—') : '—');
  return (
    <div className="space-y-6">
      <BudgetTotals projectId={project.id} currency={currency} />
      <BudgetCategoriesSection projectId={project.id} currency={currency} canEdit={!readOnly} />
      <RegisterTable<Expense>
        csv={{
          filename: () => csvFilename(project.name, 'gastos'),
          columns: [
            { header: 'Fecha', value: (e) => e.date },
            { header: 'Descripción', value: (e) => e.description },
            { header: 'Categoría', value: (e) => LABELS.expenseCategory[e.category] },
            { header: 'Monto', value: (e) => csvMoney(e.amountCents) },
          ],
        }}
        projectId={project.id}
        path="expenses"
        title="Gastos"
        singular="gasto"
        canEdit={!readOnly}
        emptyText="Aún no hay gastos registrados."
        itemLabel={(item) => item.description}
        defaults={{ description: '', amountCents: null, date: '', category: 'LABOR', taskId: null }}
        columns={[
          { header: 'Fecha', cell: (item) => item.date },
          { header: 'Descripción', cell: (item) => <span className="font-medium text-ink">{item.description}</span> },
          { header: 'Categoría', cell: (item) => LABELS.expenseCategory[item.category] },
          { header: 'Tarea', cell: (item) => taskTitle(item.taskId) },
          { header: 'Monto', cell: (item) => formatMoney(item.amountCents, currency) },
        ]}
        fields={[
          { name: 'description', label: 'Descripción', type: 'text' },
          { name: 'amountCents', label: 'Monto', type: 'money' },
          { name: 'date', label: 'Fecha', type: 'date' },
          {
            name: 'category',
            label: 'Categoría',
            type: 'select',
            options: options(EXPENSE_CATEGORY, LABELS.expenseCategory),
            // Contra el costo doble: las horas del equipo ya suman su costo.
            hint: (values) =>
              values.category === 'LABOR'
                ? 'Usa esta categoría para trabajo externo. Las horas del equipo ya suman su costo desde la tarifa de cada miembro.'
                : undefined,
          },
          {
            name: 'taskId',
            label: 'Tarea (opcional)',
            type: 'select',
            nullable: true,
            emptyLabel: 'Sin tarea',
            // Un gasto se liga a una tarea sin subtareas.
            options: tasks.data?.filter((t) => !t.isSummary).map((t) => ({ value: t.id, label: t.title })) ?? [],
          },
        ]}
      />
    </div>
  );
}
