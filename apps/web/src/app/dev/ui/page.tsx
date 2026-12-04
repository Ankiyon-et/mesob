import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  EmptyState,
  FileText,
  IconAction,
  Input,
  Label,
  ListItem,
  PageHeader,
  PinPad,
  Plus,
  Progress,
  QuickExitButton,
  RadioGroup,
  RadioGroupItem,
  ResourceCard,
  Select,
  Separator,
  Shield,
  Skeleton,
  StepDots,
  Switch,
  Tabs,
  Textarea,
} from '@bruh/ui';
import { LanguageSwitcher } from '../../../shared/components/language-switcher';
import { ThemeToggle } from '../../../shared/components/theme-toggle';
import { ConfirmDialogDemo } from './confirm-dialog-demo';
import {
  DialogDemo,
  DrawerDemo,
  FormDemo,
  ScrollAreaDemo,
  SheetDemo,
  ToastDemo,
  TooltipDemo,
} from './primitive-demos';

function KitchenSection({
  title,
  description,
  children,
}: Readonly<{ title: string; description?: string; children: ReactNode }>) {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="text-foreground text-xl font-semibold">{title}</h2>
        {description ? <p className="text-muted-foreground mt-1 text-sm">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}

function TokenSwatch({ name, className }: Readonly<{ name: string; className: string }>) {
  return (
    <div className="border-border bg-card overflow-hidden rounded-lg border">
      <div className={`h-16 ${className}`} />
      <div className="text-card-foreground p-3 text-sm font-medium">{name}</div>
    </div>
  );
}

export default function UiKitchenSinkPage() {
  if (process.env.NODE_ENV === 'production') {
    notFound();
  }

  return (
    <main className="bg-background text-foreground min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-10">
        <PageHeader
          title="Design system kitchen sink"
          description="Development-only preview of tokens, themes, typography, primitives, and composite components."
          actions={<ThemeToggle />}
        />

        <KitchenSection
          title="Theme and language shells"
          description="Theme and locale switching are wired to the shared providers."
        >
          <div className="flex flex-wrap items-center gap-4">
            <ThemeToggle />
            <LanguageSwitcher />
          </div>
          <Card>
            <CardContent className="grid gap-4 pt-6 md:grid-cols-3">
              <p lang="en">English text uses Noto Sans with a 16 px base size.</p>
              <p lang="am">አማርኛ ጽሑፍ በNoto Sans Ethiopic እና በቂ የመስመር ከፍታ ይታያል።</p>
              <p lang="om">Afaan Oromoo uses the Latin font stack with clear, calm spacing.</p>
            </CardContent>
          </Card>
        </KitchenSection>

        <KitchenSection
          title="Semantic color tokens"
          description="Components consume semantic tokens rather than hard-coded colors."
        >
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <TokenSwatch name="background" className="bg-background" />
            <TokenSwatch name="card" className="bg-card" />
            <TokenSwatch name="primary" className="bg-primary" />
            <TokenSwatch name="secondary" className="bg-secondary" />
            <TokenSwatch name="accent" className="bg-accent" />
            <TokenSwatch name="muted" className="bg-muted" />
            <TokenSwatch name="success" className="bg-success" />
            <TokenSwatch name="warning" className="bg-warning" />
            <TokenSwatch name="destructive" className="bg-destructive" />
            <TokenSwatch name="exit" className="bg-exit" />
            <TokenSwatch name="border" className="bg-border" />
            <TokenSwatch name="ring" className="bg-ring" />
          </div>
        </KitchenSection>

        <KitchenSection
          title="Buttons and actions"
          description="Primary actions use icon plus label and large touch targets."
        >
          <div className="flex flex-wrap items-center gap-3">
            <Button>
              <Plus aria-hidden="true" />
              Primary
            </Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Destructive</Button>
            <QuickExitButton label="Quick exit" position="inline" />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <IconAction
              icon={<FileText />}
              label="Document"
              description="Large icon-first action"
            />
            <IconAction icon={<Shield />} label="Safety" description="Calm supporting copy" />
            <IconAction icon={<Plus />} label="Add" description="48 px minimum target" />
          </div>
        </KitchenSection>

        <KitchenSection
          title="Form primitives"
          description="Inputs use card, input, ring, and foreground tokens."
        >
          <Card>
            <CardContent className="grid gap-5 pt-6 md:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="kitchen-input">Text input</Label>
                <Input id="kitchen-input" placeholder="Short label" />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="kitchen-select">Select</Label>
                <Select id="kitchen-select" defaultValue="one">
                  <option value="one">First option</option>
                  <option value="two">Second option</option>
                </Select>
              </div>
              <div className="flex flex-col gap-2 md:col-span-2">
                <Label htmlFor="kitchen-textarea">Textarea</Label>
                <Textarea id="kitchen-textarea" placeholder="Longer text" />
              </div>
              <div className="flex items-center gap-3">
                <Checkbox id="kitchen-checkbox" defaultChecked />
                <Label htmlFor="kitchen-checkbox">Checkbox example</Label>
              </div>
              <div className="flex items-center gap-3">
                <Switch label="Switch example" defaultChecked />
                <span className="text-muted-foreground text-sm">Switch example</span>
              </div>
              <RadioGroup className="md:col-span-2" aria-label="Radio example">
                <div className="flex items-center gap-3">
                  <RadioGroupItem id="radio-one" name="kitchen-radio" defaultChecked />
                  <Label htmlFor="radio-one">Radio option one</Label>
                </div>
                <div className="flex items-center gap-3">
                  <RadioGroupItem id="radio-two" name="kitchen-radio" />
                  <Label htmlFor="radio-two">Radio option two</Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>
        </KitchenSection>

        <KitchenSection
          title="Overlay and utility primitives"
          description="Dialog, sheet, drawer, tooltip, toast, scroll area, and form primitives are demonstrated with local development-only state."
        >
          <div className="flex flex-wrap gap-3">
            <DialogDemo />
            <SheetDemo />
            <DrawerDemo />
            <TooltipDemo />
            <ToastDemo />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Scroll area</CardTitle>
                <CardDescription>
                  Bounded scrolling uses semantic border and foreground tokens.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollAreaDemo />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Form primitive</CardTitle>
                <CardDescription>
                  React Hook Form integration with accessible labels and messages.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <FormDemo />
              </CardContent>
            </Card>
          </div>
        </KitchenSection>

        <KitchenSection title="Feedback and progress">
          <div className="flex flex-wrap gap-2">
            <Badge>Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="success">Success</Badge>
            <Badge variant="warning">Warning</Badge>
            <Badge variant="destructive">Destructive</Badge>
            <Badge variant="outline">Outline</Badge>
          </div>
          <Progress value={66} aria-label="Example progress" />
          <StepDots total={4} current={2} label="Wizard progress" />
          <Skeleton className="h-20 w-full" />
          <Separator />
        </KitchenSection>

        <KitchenSection title="Cards, lists, and empty states">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Card title</CardTitle>
                <CardDescription>Supporting description in muted foreground.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <ListItem
                  title="List item"
                  description="Secondary text"
                  leading={<FileText />}
                  trailing={<Badge variant="outline">Meta</Badge>}
                />
                <ListItem
                  title="Another item"
                  description="Calm and readable"
                  leading={<Shield />}
                />
              </CardContent>
            </Card>
            <EmptyState
              icon={<FileText />}
              title="Nothing here yet"
              description="Use empty states to explain the next useful action without blame or alarm."
              action={<Button variant="secondary">Example action</Button>}
            />
          </div>
          <ResourceCard
            name="Example support service"
            category="Legal"
            hours="Monday–Friday, 8:30–17:30"
            phones={['0110000000']}
            description="Directory data is placeholder-only until verified resource content is collected."
            callLabel="Call"
            copyLabel="Copy"
            copiedLabel="Copied"
          />
        </KitchenSection>

        <KitchenSection title="Navigation and wizard patterns">
          <Tabs
            tabs={[
              {
                value: 'first',
                label: 'First',
                content: (
                  <Card>
                    <CardContent className="pt-6">First tab content</CardContent>
                  </Card>
                ),
              },
              {
                value: 'second',
                label: 'Second',
                content: (
                  <Card>
                    <CardContent className="pt-6">Second tab content</CardContent>
                  </Card>
                ),
              },
            ]}
          />
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Numeric keypad</CardTitle>
                <CardDescription>
                  No visible security wording; reusable by the disguise interface.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <PinPad />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Confirmation</CardTitle>
                <CardDescription>
                  Dialog behavior is demonstrated locally in this development page.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ConfirmDialogDemo />
              </CardContent>
            </Card>
          </div>
        </KitchenSection>
      </div>
    </main>
  );
}
