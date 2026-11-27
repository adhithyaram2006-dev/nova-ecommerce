import React from 'react';

interface Product3DErrorBoundaryProps {
  fallbackImage: string;
  productName: string;
  children: React.ReactNode;
}

interface Product3DErrorBoundaryState {
  hasError: boolean;
}

/**
 * Isolates WebGL/3D errors so a failed 3D scene or GPU context loss
 * never disrupts the ecommerce experience and cleanly falls back to the product image.
 */
export class Product3DErrorBoundary extends React.Component<
  Product3DErrorBoundaryProps,
  Product3DErrorBoundaryState
> {
  constructor(props: Product3DErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): Product3DErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    console.warn('[NOVA 3D Viewer] Falling back to product image:', error.message);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="relative aspect-square rounded-2xl overflow-hidden border border-[var(--border-color)] bg-neutral-100 dark:bg-neutral-800">
          <img
            src={this.props.fallbackImage}
            alt={this.props.productName}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-3 left-3 bg-black/75 text-white text-xs px-3 py-1.5 rounded-lg">
            3D view unavailable on this device
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
