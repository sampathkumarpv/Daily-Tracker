// The client rules require a `name` attribute on containers (for debugging and tests).
// React's HTML typings do not include it on div/p/etc., so declare it once here instead of
// suppressing the error at every call site.
import 'react';

declare module 'react' {
  // Declaration merging needs the same type parameter list as React's interface, even though
  // the body does not use it, so the unused-variable rule is disabled for this line only.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface HTMLAttributes<T> {
    name?: string;
  }
}
