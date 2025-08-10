import { NavigateFunction, Location } from 'react-router';
import { ComponentType, ReactNode } from 'react';

// Extend the global Window interface to include your custom properties
declare global {
  interface Window {
    // Add any custom properties you need to access on the window object
    __REDUX_DEVTOOLS_EXTENSION_COMPOSE__?: typeof compose;
  }
}

declare module 'react-router-dom' {
  // Re-export all types from react-router-dom
  export * from 'react-router-dom/declarations/';
  
  // Core exports
  export const BrowserRouter: ComponentType<{}>;
  export const HashRouter: ComponentType<{}>;
  export const Link: ComponentType<{
    to: string;
    className?: string;
    style?: React.CSSProperties;
    children?: ReactNode;
    [key: string]: any;
  }>;
  
  // Hooks
  export function useNavigate(): NavigateFunction;
  export function useLocation(): Location;
  export function useParams<T = {}>(): T;
  export function useSearchParams(): [URLSearchParams, (params: URLSearchParams) => void];
  export function useRoutes(routes: any[]): ReactNode;
  
  // Components
  export const NavLink: ComponentType<{
    to: string;
    className?: string | ((props: { isActive: boolean }) => string);
    style?: React.CSSProperties | ((props: { isActive: boolean }) => React.CSSProperties);
    children?: ReactNode | ((props: { isActive: boolean }) => ReactNode);
    end?: boolean;
    [key: string]: any;
  }>;
  
  export const Outlet: ComponentType<{}>;
  
  // Route related types
  export interface RouteProps {
    path?: string;
    element?: ReactNode | null;
    children?: RouteProps[];
    index?: boolean;
  }
  
  export interface RouterProps {
    basename?: string;
    children?: ReactNode;
    location?: Partial<Location> | string;
    navigationType?: 'PUSH' | 'REPLACE' | 'POP';
    navigator?: any;
    static?: boolean;
  }
}

// Declare types for react-hot-toast
declare module 'react-hot-toast' {
  interface ToastOptions {
    duration?: number;
    position?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
    className?: string;
    style?: React.CSSProperties;
    icon?: ReactNode;
    ariaProps?: {
      role: 'status' | 'alert';
      'aria-live': 'assertive' | 'off' | 'polite';
    };
  }

  interface Toast {
    id: string;
    type: 'success' | 'error' | 'loading' | 'blank';
    message: ReactNode;
    icon?: ReactNode;
    duration?: number;
    position?: ToastOptions['position'];
    style?: React.CSSProperties;
    className?: string;
    createdAt: number;
    visible: boolean;
    height?: number;
  }

  type ToastType = 'success' | 'error' | 'loading' | 'blank';

  const toast: {
    (message: ReactNode, opts?: ToastOptions): string;
    success: (message: ReactNode, opts?: ToastOptions) => string;
    error: (message: ReactNode, opts?: ToastOptions) => string;
    loading: (message: ReactNode, opts?: ToastOptions) => string;
    custom: (message: ReactNode, opts?: ToastOptions) => string;
    dismiss: (toastId?: string) => void;
    remove: (toastId?: string) => void;
    promise: <T,>(
      promise: Promise<T>,
      msgs: {
        loading: ReactNode;
        success: ReactNode | ((data: T) => ReactNode);
        error: ReactNode | ((error: any) => ReactNode);
      },
      opts?: ToastOptions
    ) => Promise<T>;
  };

  export { Toast, ToastOptions, ToastType };
  export default toast;
}
