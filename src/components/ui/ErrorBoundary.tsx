import { logger } from '@/utils/logger';
import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    logger.error(`Error capturado: ${JSON.stringify(error)} ${JSON.stringify(errorInfo)}`);
  }

  render() {
    if (this.state.hasError) {
      return <div>Algo salió mal. Revisa la consola para más detalles.</div>;
    }
    return this.props.children;
  }
}