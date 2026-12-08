import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Button } from './Button'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  error: Error | null
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('GTH interface error', error, info.componentStack)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-canvas px-page">
          <div className="glass-panel max-w-lg p-10">
            <p className="label-micro text-negative">Interface fault</p>
            <h1 className="mt-2 text-2xl font-semibold text-text-primary">
              This screen could not render.
            </h1>
            <p className="mt-3 text-sm text-text-muted">
              The foundation error boundary caught a rendering failure. Refresh
              the page or return home. No account action was submitted.
            </p>
            <div className="mt-6 flex gap-3">
              <Button onClick={() => window.location.assign('/')}>
                Return home
              </Button>
              <Button
                variant="secondary"
                onClick={() => window.location.reload()}
              >
                Reload
              </Button>
            </div>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
