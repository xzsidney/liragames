import { QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'framer-motion';
import { RouterProvider } from 'react-router-dom';
import { queryClient } from '@/app/queryClient';
import { router } from '@/app/router';
import { AppErrorBoundary } from '@/shared/components/AppErrorBoundary';
import { NoiseOverlay } from '@/shared/ui/NoiseOverlay';

export function App() {
  return (
    <AppErrorBoundary>
      <MotionConfig reducedMotion="user">
        <QueryClientProvider client={queryClient}>
          <NoiseOverlay />
          <RouterProvider router={router} />
        </QueryClientProvider>
      </MotionConfig>
    </AppErrorBoundary>
  );
}

export default App;
