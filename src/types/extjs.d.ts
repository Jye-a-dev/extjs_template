/**
 * Type-safe declarations for Ext JS Modern MVVM & Sencha Cmd integration.
 *
 * This file provides structural contracts without bundling commercial or GPLv3
 * Sencha SDK source code. When a licensed `@sencha/ext-modern` package or
 * Sencha Cmd bundle is attached, `window.Ext` resolves against these types.
 */

export type ExtRecordId = string | number;

export type ExtSortDirection = 'ASC' | 'DESC';

export interface ExtSorter<T extends Record<string, unknown>> {
  property: keyof T & string;
  direction: ExtSortDirection;
}

export type ExtFilterFn<T extends Record<string, unknown>> = (record: T) => boolean;

export interface ExtModelField<T extends Record<string, unknown>> {
  name: keyof T & string;
  type?: 'string' | 'number' | 'boolean' | 'date' | 'auto';
  defaultValue?: T[keyof T];
}

export interface ExtModelConfig<T extends Record<string, unknown>> {
  idProperty?: keyof T & string;
  fields: Array<ExtModelField<T>>;
}

export interface ExtStoreConfig<T extends Record<string, unknown>> {
  model: ExtModelConfig<T>;
  data?: T[];
  sorters?: Array<ExtSorter<T>>;
  autoLoad?: boolean;
}

export type ExtFormulaMap<TState extends Record<string, unknown>> = Record<
  string,
  (data: Readonly<TState>) => unknown
>;

export interface ExtViewModelConfig<
  TState extends Record<string, unknown>,
  TFormulas extends ExtFormulaMap<TState> = ExtFormulaMap<TState>,
> {
  data: TState;
  formulas?: TFormulas;
}

export interface ExtApplicationConfig {
  name: string;
  mainView?: string;
  launch?: () => void | Promise<void>;
}

export interface ExtNamespace {
  application: (config: ExtApplicationConfig) => void;
  define: (className: string, config: Record<string, unknown>) => void;
  create: <T = unknown>(className: string, config?: Record<string, unknown>) => T;
}

declare global {
  interface Window {
    Ext?: ExtNamespace;
  }
}

export {};
