declare module 'splitting' {
  export interface SplittingOptions {
    target?: string | Element | NodeListOf<Element> | ArrayLike<Element>;
    by?: string;
    key?: string;
  }

  // The library returns an array of results; we keep it loose to avoid overfitting.
  export default function Splitting(options?: SplittingOptions): unknown[];
}

