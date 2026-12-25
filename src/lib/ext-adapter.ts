import type {
  ExtFilterFn,
  ExtFormulaMap,
  ExtModelConfig,
  ExtRecordId,
  ExtSorter,
  ExtStoreConfig,
  ExtViewModelConfig,
} from '@/types/extjs';

export type Unsubscribe = () => void;

/**
 * Type-safe record wrapper modeled after `Ext.data.Model`.
 */
export class ExtModel<T extends Record<string, unknown>> {
  private readonly idProperty: keyof T & string;
  private data: T;
  private committedData: T;

  constructor(config: ExtModelConfig<T>, initialData: T) {
    this.idProperty = (config.idProperty ?? 'id') as keyof T & string;
    this.data = { ...initialData };
    this.committedData = { ...initialData };
  }

  getId(): ExtRecordId {
    const value = this.data[this.idProperty];
    if (typeof value === 'string' || typeof value === 'number') {
      return value;
    }
    throw new Error(`Model record is missing valid idProperty "${this.idProperty}"`);
  }

  get<K extends keyof T>(field: K): T[K] {
    return this.data[field];
  }

  set<K extends keyof T>(field: K, value: T[K]): void {
    this.data = { ...this.data, [field]: value };
  }

  getData(): Readonly<T> {
    return { ...this.data };
  }

  isDirty(): boolean {
    return (Object.keys(this.data) as Array<keyof T>).some(
      (key) => !Object.is(this.data[key], this.committedData[key]),
    );
  }

  commit(): void {
    this.committedData = { ...this.data };
  }

  reject(): void {
    this.data = { ...this.committedData };
  }
}

/**
 * Reactive collection store modeled after `Ext.data.Store`.
 */
export class ExtStore<T extends Record<string, unknown>> {
  private readonly modelConfig: ExtModelConfig<T>;
  private records: Array<ExtModel<T>> = [];
  private sorters: Array<ExtSorter<T>> = [];
  private activeFilter: ExtFilterFn<T> | null = null;
  private readonly listeners = new Set<(items: ReadonlyArray<T>) => void>();

  constructor(config: ExtStoreConfig<T>) {
    this.modelConfig = config.model;
    this.sorters = config.sorters ? [...config.sorters] : [];
    if (config.data) {
      this.loadData(config.data);
    }
  }

  subscribe(listener: (items: ReadonlyArray<T>) => void): Unsubscribe {
    this.listeners.add(listener);
    listener(this.getRange());
    return () => {
      this.listeners.delete(listener);
    };
  }

  loadData(items: ReadonlyArray<T>): void {
    this.records = items.map((item) => new ExtModel(this.modelConfig, item));
    this.notify();
  }

  add(item: T): ExtModel<T> {
    const model = new ExtModel(this.modelConfig, item);
    this.records = [model, ...this.records];
    this.notify();
    return model;
  }

  updateById(id: ExtRecordId, updater: (current: Readonly<T>) => T): boolean {
    const index = this.records.findIndex((record) => record.getId() === id);
    const existing = this.records[index];
    if (!existing) {
      return false;
    }
    const nextData = updater(existing.getData());
    const updated = new ExtModel(this.modelConfig, nextData);
    this.records = [...this.records.slice(0, index), updated, ...this.records.slice(index + 1)];
    this.notify();
    return true;
  }

  removeById(id: ExtRecordId): boolean {
    const nextRecords = this.records.filter((record) => record.getId() !== id);
    if (nextRecords.length === this.records.length) {
      return false;
    }
    this.records = nextRecords;
    this.notify();
    return true;
  }

  getById(id: ExtRecordId): Readonly<T> | undefined {
    return this.records.find((record) => record.getId() === id)?.getData();
  }

  filter(predicate: ExtFilterFn<T>): void {
    this.activeFilter = predicate;
    this.notify();
  }

  clearFilter(): void {
    this.activeFilter = null;
    this.notify();
  }

  sort(sorters: Array<ExtSorter<T>>): void {
    this.sorters = [...sorters];
    this.notify();
  }

  getAll(): ReadonlyArray<T> {
    return this.records.map((record) => record.getData());
  }

  getRange(): ReadonlyArray<T> {
    let items = this.getAll();

    if (this.activeFilter) {
      const predicate = this.activeFilter;
      items = items.filter((item) => predicate(item));
    }

    if (this.sorters.length > 0) {
      const sorters = this.sorters;
      items = [...items].sort((left, right) => {
        for (const sorter of sorters) {
          const a = left[sorter.property];
          const b = right[sorter.property];
          if (Object.is(a, b)) {
            continue;
          }
          const dir = sorter.direction === 'ASC' ? 1 : -1;
          if (typeof a === 'number' && typeof b === 'number') {
            return (a - b) * dir;
          }
          return String(a).localeCompare(String(b)) * dir;
        }
        return 0;
      });
    }

    return items;
  }

  getCount(): number {
    return this.getRange().length;
  }

  private notify(): void {
    const snapshot = this.getRange();
    for (const listener of this.listeners) {
      listener(snapshot);
    }
  }
}

/**
 * Reactive ViewModel modeled after `Ext.app.ViewModel` with derived formulas.
 */
export class ExtViewModel<
  TState extends Record<string, unknown>,
  TFormulas extends ExtFormulaMap<TState> = ExtFormulaMap<TState>,
> {
  private state: TState;
  private readonly formulas: TFormulas;
  private readonly listeners = new Set<(state: Readonly<TState>) => void>();

  constructor(config: ExtViewModelConfig<TState, TFormulas>) {
    this.state = { ...config.data };
    this.formulas = (config.formulas ?? {}) as TFormulas;
  }

  get<K extends keyof TState>(key: K): TState[K] {
    return this.state[key];
  }

  set<K extends keyof TState>(key: K, value: TState[K]): void {
    if (Object.is(this.state[key], value)) {
      return;
    }
    this.state = { ...this.state, [key]: value };
    this.notify();
  }

  patch(partial: Partial<TState>): void {
    this.state = { ...this.state, ...partial };
    this.notify();
  }

  getState(): Readonly<TState> {
    return { ...this.state };
  }

  getFormula<K extends keyof TFormulas>(name: K): ReturnType<TFormulas[K]> {
    const formula = this.formulas[name];
    if (!formula) {
      throw new Error(`Unknown ViewModel formula "${String(name)}"`);
    }
    return formula(this.state) as ReturnType<TFormulas[K]>;
  }

  subscribe(listener: (state: Readonly<TState>) => void): Unsubscribe {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    const snapshot = this.getState();
    for (const listener of this.listeners) {
      listener(snapshot);
    }
  }
}

/**
 * Base ViewController modeled after `Ext.app.ViewController`.
 */
export abstract class ExtViewController<
  TView extends ExtView<TState, TFormulas, ExtViewController<TView, TState, TFormulas>>,
  TState extends Record<string, unknown>,
  TFormulas extends ExtFormulaMap<TState> = ExtFormulaMap<TState>,
> {
  private view: TView | null = null;

  attach(view: TView): void {
    this.view = view;
    this.init();
  }

  protected getView(): TView {
    if (!this.view) {
      throw new Error('ViewController is not attached to a View');
    }
    return this.view;
  }

  protected getViewModel(): ExtViewModel<TState, TFormulas> {
    return this.getView().getViewModel();
  }

  init(): void {}

  destroy(): void {}
}

/**
 * Base Modern-style View modeled after `Ext.Component` / `Ext.Container`.
 * Tracks DOM event listeners and subscriptions for deterministic cleanup.
 */
export abstract class ExtView<
  TState extends Record<string, unknown>,
  TFormulas extends ExtFormulaMap<TState>,
  TController extends ExtViewController<ExtView<TState, TFormulas, TController>, TState, TFormulas>,
> {
  protected container: HTMLElement | null = null;
  private readonly cleanups: Unsubscribe[] = [];
  private readonly domCleanups: Unsubscribe[] = [];

  constructor(
    protected readonly viewModel: ExtViewModel<TState, TFormulas>,
    protected readonly controller: TController,
  ) {}

  getViewModel(): ExtViewModel<TState, TFormulas> {
    return this.viewModel;
  }

  mount(target: HTMLElement): void {
    this.container = target;
    this.registerCleanup(this.viewModel.subscribe(() => this.redraw()));
    this.controller.attach(this);
    this.redraw();
  }

  protected registerCleanup(unsubscribe: Unsubscribe): void {
    this.cleanups.push(unsubscribe);
  }

  protected listen<K extends keyof HTMLElementEventMap>(
    element: HTMLElement,
    event: K,
    handler: (ev: HTMLElementEventMap[K]) => void,
  ): void {
    const wrapped = handler as EventListener;
    element.addEventListener(event, wrapped);
    this.domCleanups.push(() => {
      element.removeEventListener(event, wrapped);
    });
  }

  protected clearDomListeners(): void {
    while (this.domCleanups.length > 0) {
      const cleanup = this.domCleanups.pop();
      cleanup?.();
    }
  }

  protected redraw(): void {
    if (!this.container) {
      return;
    }
    this.clearDomListeners();
    this.render(this.container);
  }

  protected abstract render(container: HTMLElement): void;

  destroy(): void {
    this.clearDomListeners();
    while (this.cleanups.length > 0) {
      const cleanup = this.cleanups.pop();
      cleanup?.();
    }
    this.controller.destroy();
    if (this.container) {
      this.container.replaceChildren();
      this.container = null;
    }
  }
}
