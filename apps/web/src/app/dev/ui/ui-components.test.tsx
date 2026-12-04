import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useForm } from 'react-hook-form';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  LanguageSwitcher,
  PinPad,
  StepDots,
} from '@bruh/ui';

afterEach(cleanup);

describe('design system foundation components', () => {
  it('renders a button with large touch-target defaults', () => {
    render(<Button>Save</Button>);

    const button = screen.getByRole('button', { name: 'Save' });
    expect(button.className).toContain('h-12');
    expect(button.className).toContain('bg-primary');
  });

  it('reports keypad digits and editing actions', () => {
    const onDigit = vi.fn();
    const onBackspace = vi.fn();
    const onClear = vi.fn();
    render(<PinPad onDigit={onDigit} onBackspace={onBackspace} onClear={onClear} />);

    fireEvent.click(screen.getByRole('button', { name: '7' }));
    fireEvent.click(screen.getByRole('button', { name: 'Backspace' }));
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));

    expect(onDigit).toHaveBeenCalledWith('7');
    expect(onBackspace).toHaveBeenCalledTimes(1);
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('marks the current wizard step', () => {
    render(<StepDots total={3} current={2} label="Example progress" />);

    expect(screen.getByRole('listitem', { current: 'step' })).toBeTruthy();
  });

  it('changes the selected language in the language-switcher shell', () => {
    const onLocaleChange = vi.fn();
    render(<LanguageSwitcher onLocaleChange={onLocaleChange} />);

    const amharic = screen.getByRole('button', { name: 'አማርኛ' });
    fireEvent.click(amharic);

    expect(onLocaleChange).toHaveBeenCalledWith('am');
    expect(amharic.getAttribute('aria-pressed')).toBe('true');
  });

  it('opens the Radix dialog primitive', () => {
    render(
      <Dialog>
        <DialogTrigger>Open dialog</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Example dialog</DialogTitle>
            <DialogDescription>Dialog description</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Open dialog' }));

    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getByText('Example dialog')).toBeTruthy();
  });

  it('connects form labels and validation messages to inputs', async () => {
    function TestForm() {
      const form = useForm<{ example: string }>({ defaultValues: { example: '' } });

      return (
        <Form {...form}>
          <form aria-label="Example form" onSubmit={form.handleSubmit(() => {})}>
            <FormField
              control={form.control}
              name="example"
              rules={{ required: 'Example is required.' }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Example</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit">Submit</Button>
          </form>
        </Form>
      );
    }

    render(<TestForm />);

    const input = screen.getByLabelText('Example');
    fireEvent.submit(input.closest('form') as HTMLFormElement);

    await waitFor(() => expect(input.getAttribute('aria-invalid')).toBe('true'));
    expect(await screen.findByText('Example is required.')).toBeTruthy();
  });
});
