'use client';

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  ScrollArea,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  toast,
} from '@bruh/ui';
import { useForm } from 'react-hook-form';

export function DialogDemo() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Open dialog</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Dialog primitive</DialogTitle>
          <DialogDescription>
            Focus management, escape handling, and overlay behavior come from Radix Dialog.
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}

export function SheetDemo() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Open sheet</Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Sheet primitive</SheetTitle>
          <SheetDescription>
            Side panels can hold secondary navigation or supporting actions.
          </SheetDescription>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  );
}

export function DrawerDemo() {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="outline">Open drawer</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Drawer primitive</DrawerTitle>
          <DrawerDescription>
            Bottom drawers support mobile-first workflows without adding alarm or clutter.
          </DrawerDescription>
        </DrawerHeader>
      </DrawerContent>
    </Drawer>
  );
}

export function TooltipDemo() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="outline">Hover or focus</Button>
        </TooltipTrigger>
        <TooltipContent>Calm helper text</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function ToastDemo() {
  return (
    <Button
      variant="outline"
      onClick={() =>
        toast('Example notification', {
          description: 'Use concise, non-alarming feedback copy.',
        })
      }
    >
      Show toast
    </Button>
  );
}

export function ScrollAreaDemo() {
  return (
    <ScrollArea className="border-border h-36 w-full rounded-lg border p-4">
      <div className="flex flex-col gap-3 pr-3 text-sm">
        {Array.from({ length: 12 }, (_, index) => (
          <p key={index}>
            Scrollable row {index + 1}: predictable spacing and semantic foreground colors.
          </p>
        ))}
      </div>
    </ScrollArea>
  );
}

type ExampleFormValues = {
  supportName: string;
};

export function FormDemo() {
  const form = useForm<ExampleFormValues>({
    defaultValues: {
      supportName: '',
    },
  });

  return (
    <Form {...form}>
      <form
        className="grid gap-4"
        noValidate
        onSubmit={form.handleSubmit(() => {
          toast('Form submitted', {
            description: 'This only demonstrates the form primitive.',
          });
          form.reset();
        })}
      >
        <FormField
          control={form.control}
          name="supportName"
          rules={{ required: 'Enter a short example name.' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Example name</FormLabel>
              <FormControl>
                <Input placeholder="Short example" {...field} />
              </FormControl>
              <FormDescription>Validation and accessible descriptions are wired.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-fit">
          Submit form
        </Button>
      </form>
    </Form>
  );
}
