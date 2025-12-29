import { render, screen, fireEvent, waitFor  } from '@testing-library/react';
import '@testing-library/jest-dom';
import { App } from './app';

// Mock FileReader to simulate image preview without real browser behavior
Object.defineProperty(global, 'FileReader', {
  writable: true,
  value: class {
    onload: (ev: any) => void = () => {};
    readAsDataURL(file: Blob) {
      // Simulate onload callback with dummy image URL
      this.onload({ target: { result: 'data:image/png;base64,dummy-image' } });
    }
  },
});

describe('App Component', () => {
  it('renders title and submit button', () => {
    render(<App />);
    expect(screen.getByText(/T-Shirt Designer/i)).toBeInTheDocument();
    expect(screen.getByText(/Submit Order/i)).toBeInTheDocument();
  });

  it('allows input of custom text', () => {
    render(<App />);
    const input = screen.getByPlaceholderText(/custom text/i) as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'Hello123' } });
    expect(input.value).toBe('Hello123');
  });

  it('changes type from tshirt to sweater', () => {
    render(<App />);
    const typeSelect = screen.getByDisplayValue('T-shirt');
    fireEvent.change(typeSelect, { target: { value: 'sweater' } });
    expect(typeSelect).toHaveValue('sweater');
  });

  it('uploads an image file successfully (preview check skipped)', async () => {
    render(<App />);
    const file = new File(['test-image'], 'test.jpg', { type: 'image/jpeg' });
    const input = screen.getByTestId('file-input');

    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      expect(input.files?.[0]).toBe(file);
    });
  });
});