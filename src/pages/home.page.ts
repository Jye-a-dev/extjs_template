import { TaskViewController } from '@/features/example/components/task-controller';
import { TaskView } from '@/features/example/components/task-view';
import { createTaskViewModel } from '@/features/example/components/task-view-model';
import { createTaskStore } from '@/features/example/stores/task.store';

export function mountHomePage(container: HTMLElement): () => void {
  const store = createTaskStore();
  const viewModel = createTaskViewModel();
  const controller = new TaskViewController(store);
  const view = new TaskView(viewModel, controller);

  view.mount(container);

  return () => {
    view.destroy();
  };
}
