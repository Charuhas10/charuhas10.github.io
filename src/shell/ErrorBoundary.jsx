import { Component, Fragment } from "react";

/**
 * Generic error boundary. `fallback(retry)` renders the error UI; `retry` calls `onRetry`
 * and remounts the children (used for lazy chunks that fail to load, or a failed WebGL scene).
 */
export default class ErrorBoundary extends Component {
  state = { failed: false, attempt: 0 };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  retry = () => {
    this.props.onRetry?.();
    this.setState((s) => ({ failed: false, attempt: s.attempt + 1 }));
  };

  render() {
    if (this.state.failed) return this.props.fallback(this.retry);
    return <Fragment key={this.state.attempt}>{this.props.children}</Fragment>;
  }
}
