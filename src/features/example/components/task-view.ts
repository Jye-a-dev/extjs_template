import { CheckCircle2, Circle, Plus, RefreshCw, Trash2, createElement } from 'lucide';
import { createBadge, createButton, createCard, type BadgeTone } from '@/components/ui';
import { env } from '@/config/env';
import type { TaskViewController } from '@/features/example/components/task-controller';
import type {
  TaskViewFormulas,
  TaskViewState,
} from '@/features/example/components/task-view-model';
import type { TaskFilter, TaskItem, TaskPriority } from '@/features/example/types/task.types';
import { ExtView } from '@/lib/ext-adapter';
import { cn } from '@/utils/cn';

const PRIORITY_TONES: Record<TaskPriority, BadgeTone> = {
  high: 'danger',
  medium: 'warning',
  low: 'info',
};

const FILTER_LABELS: Array<{ value: TaskFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
];

export class TaskView extends ExtView<TaskViewState, TaskViewFormulas, TaskViewController> {
  private draftTitle = '';
  private draftPriority: TaskPriority = 'medium';

  protected override render(container: HTMLElement): void {
    const state = this.viewModel.getState();
    const totalCount = this.viewModel.getFormula('totalCount');
    const pendingCount = this.viewModel.getFormula('pendingCount');
    const completedCount = this.viewModel.getFormula('completedCount');
    const filteredTasks = this.viewModel.getFormula('filteredTasks');

    const wrapper = document.createElement('div');
    wrapper.className =
      'mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-6 px-4 py-10 sm:px-6';

    // Header
    const header = document.createElement('header');
    header.className = 'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between';

    const titleGroup = document.createElement('div');
    const heading = document.createElement('h1');
    heading.className = 'text-2xl font-semibold tracking-tight text-slate-50';
    heading.textContent = env.VITE_APP_TITLE;

    const subtitle = document.createElement('p');
    subtitle.className = 'text-sm text-slate-400';
    subtitle.textContent =
      'Ext JS Modern MVVM Adapter • Vite + TypeScript Strict + Tailwind v4 + Zod';

    titleGroup.append(heading, subtitle);

    const statusGroup = document.createElement('div');
    statusGroup.className = 'flex items-center gap-2';

    const sourceLabel =
      state.dataSource === 'remote'
        ? 'API Connected'
        : state.dataSource === 'offline-fallback'
          ? 'Offline Seed'
          : 'Initializing';
    const sourceTone: BadgeTone = state.dataSource === 'remote' ? 'success' : 'neutral';
    statusGroup.append(createBadge(sourceLabel, sourceTone));

    const refreshBtn = createButton({
      variant: 'secondary',
      size: 'sm',
      disabled: state.loading,
      ariaLabel: 'Reload tasks',
    });
    const refreshIcon = createElement(RefreshCw, {
      class: cn('h-3.5 w-3.5', state.loading && 'animate-spin'),
    });
    const refreshText = document.createElement('span');
    refreshText.textContent = state.loading ? 'Syncing...' : 'Sync';
    refreshBtn.append(refreshIcon, refreshText);
    this.listen(refreshBtn, 'click', () => {
      void this.controller.loadTasks();
    });
    statusGroup.append(refreshBtn);

    header.append(titleGroup, statusGroup);

    // Metrics bar
    const metricsGrid = document.createElement('section');
    metricsGrid.className = 'grid grid-cols-3 gap-3';
    metricsGrid.append(
      this.createMetricCard('Total Tasks', String(totalCount)),
      this.createMetricCard('Pending', String(pendingCount)),
      this.createMetricCard('Completed', String(completedCount)),
    );

    // Add Task Form Card
    const formCard = createCard('space-y-3');
    const form = document.createElement('form');
    form.className = 'flex flex-col gap-3 sm:flex-row';

    const titleInput = document.createElement('input');
    titleInput.type = 'text';
    titleInput.placeholder = 'Add a new MVVM task...';
    titleInput.value = this.draftTitle;
    titleInput.className =
      'h-9 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none';
    this.listen(titleInput, 'input', () => {
      this.draftTitle = titleInput.value;
    });

    const prioritySelect = document.createElement('select');
    prioritySelect.className =
      'h-9 rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-slate-100 focus:border-sky-500 focus:outline-none';
    for (const optionValue of ['low', 'medium', 'high'] as const) {
      const option = document.createElement('option');
      option.value = optionValue;
      option.textContent = `${optionValue.charAt(0).toUpperCase()}${optionValue.slice(1)} Priority`;
      option.selected = this.draftPriority === optionValue;
      prioritySelect.append(option);
    }
    this.listen(prioritySelect, 'change', () => {
      const value = prioritySelect.value;
      if (value === 'low' || value === 'medium' || value === 'high') {
        this.draftPriority = value;
      }
    });

    const submitBtn = createButton({
      type: 'submit',
      variant: 'primary',
      size: 'md',
    });
    submitBtn.append(createElement(Plus, { class: 'h-4 w-4' }));
    const submitLabel = document.createElement('span');
    submitLabel.textContent = 'Add Task';
    submitBtn.append(submitLabel);

    this.listen(form, 'submit', (event) => {
      event.preventDefault();
      if (this.controller.addTask(this.draftTitle, this.draftPriority)) {
        this.draftTitle = '';
      }
    });

    form.append(titleInput, prioritySelect, submitBtn);
    formCard.append(form);

    if (state.errorMessage) {
      const errorBox = document.createElement('p');
      errorBox.className = 'text-xs font-medium text-rose-400';
      errorBox.textContent = state.errorMessage;
      formCard.append(errorBox);
    }

    // Filter & List Card
    const listCard = createCard('space-y-4');
    const toolbar = document.createElement('div');
    toolbar.className = 'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between';

    const filterGroup = document.createElement('div');
    filterGroup.className = 'flex items-center gap-1.5';
    for (const item of FILTER_LABELS) {
      const active = state.filter === item.value;
      const btn = createButton({
        label: item.label,
        variant: active ? 'primary' : 'ghost',
        size: 'sm',
      });
      this.listen(btn, 'click', () => {
        this.controller.setFilter(item.value);
      });
      filterGroup.append(btn);
    }

    const searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.placeholder = 'Filter tasks...';
    searchInput.value = state.searchQuery;
    searchInput.className =
      'h-8 w-full rounded-md border border-slate-700 bg-slate-950 px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none sm:w-56';
    this.listen(searchInput, 'input', () => {
      this.controller.setSearchQuery(searchInput.value);
    });

    toolbar.append(filterGroup, searchInput);
    listCard.append(toolbar);

    const list = document.createElement('ul');
    list.className = 'divide-y divide-slate-800';

    if (filteredTasks.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'py-8 text-center text-sm text-slate-500';
      empty.textContent = state.loading ? 'Loading tasks...' : 'No matching tasks found.';
      list.append(empty);
    } else {
      for (const task of filteredTasks) {
        list.append(this.createTaskRow(task));
      }
    }

    listCard.append(list);

    wrapper.append(header, metricsGrid, formCard, listCard);
    container.replaceChildren(wrapper);
  }

  private createMetricCard(label: string, value: string): HTMLDivElement {
    const card = createCard('p-4');
    const title = document.createElement('p');
    title.className = 'text-xs font-medium uppercase tracking-wider text-slate-400';
    title.textContent = label;

    const metric = document.createElement('p');
    metric.className = 'mt-1 text-2xl font-semibold text-slate-50';
    metric.textContent = value;

    card.append(title, metric);
    return card;
  }

  private createTaskRow(task: TaskItem): HTMLLIElement {
    const row = document.createElement('li');
    row.className = 'flex items-center justify-between gap-3 py-3';

    const left = document.createElement('div');
    left.className = 'flex min-w-0 flex-1 items-center gap-3';

    const toggleBtn = createButton({
      variant: 'ghost',
      size: 'sm',
      className: 'h-7 w-7 shrink-0 p-0',
      ariaLabel: task.completed ? 'Mark task pending' : 'Mark task completed',
    });
    toggleBtn.append(
      createElement(task.completed ? CheckCircle2 : Circle, {
        class: cn('h-4 w-4', task.completed ? 'text-emerald-400' : 'text-slate-500'),
      }),
    );
    this.listen(toggleBtn, 'click', () => {
      this.controller.toggleTask(task.id);
    });

    const title = document.createElement('span');
    title.className = cn(
      'truncate text-sm',
      task.completed ? 'text-slate-500 line-through' : 'text-slate-100',
    );
    title.textContent = task.title;

    left.append(toggleBtn, title);

    const right = document.createElement('div');
    right.className = 'flex shrink-0 items-center gap-2';
    right.append(createBadge(task.priority, PRIORITY_TONES[task.priority]));

    const deleteBtn = createButton({
      variant: 'danger',
      size: 'sm',
      className: 'h-7 w-7 p-0',
      ariaLabel: 'Delete task',
    });
    deleteBtn.append(createElement(Trash2, { class: 'h-3.5 w-3.5' }));
    this.listen(deleteBtn, 'click', () => {
      this.controller.deleteTask(task.id);
    });

    right.append(deleteBtn);
    row.append(left, right);
    return row;
  }
}
