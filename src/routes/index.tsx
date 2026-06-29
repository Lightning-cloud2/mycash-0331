import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Wallet, TrendingUp, Tags } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Expense Tracker — Track your spending" },
      {
        name: "description",
        content:
          "A clean personal expense tracker. Add expenses, see totals, and break spending down by category.",
      },
      { property: "og:title", content: "Expense Tracker" },
      {
        property: "og:description",
        content: "Track personal spending by category with a clean, minimal UI.",
      },
    ],
  }),
  component: Index,
});

type Expense = {
  id: string;
  amount: number;
  category: string;
  date: string; // ISO yyyy-mm-dd
  note: string;
};

const CATEGORIES = [
  "Food",
  "Transport",
  "Housing",
  "Shopping",
  "Entertainment",
  "Health",
  "Bills",
  "Other",
] as const;

const STORAGE_KEY = "expense-tracker:v1";

const fmt = (n: number) =>
  n.toLocaleString(undefined, { style: "currency", currency: "USD" });

function Index() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setExpenses(JSON.parse(raw));
    } catch {
      /* ignore */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  }, [expenses, loaded]);

  const total = useMemo(
    () => expenses.reduce((s, e) => s + e.amount, 0),
    [expenses],
  );

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of expenses) map.set(e.category, (map.get(e.category) ?? 0) + e.amount);
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [expenses]);

  const sorted = useMemo(
    () => [...expenses].sort((a, b) => b.date.localeCompare(a.date)),
    [expenses],
  );

  const handleSave = (data: Omit<Expense, "id">, id?: string) => {
    if (id) {
      setExpenses((prev) => prev.map((e) => (e.id === id ? { ...e, ...data } : e)));
      toast.success("Expense updated");
    } else {
      setExpenses((prev) => [
        ...prev,
        { ...data, id: crypto.randomUUID() },
      ]);
      toast.success("Expense added");
    }
    setEditing(null);
    setDialogOpen(false);
  };

  const handleDelete = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    toast.success("Expense deleted");
  };

  return (
    <div className="min-h-screen bg-background">
      <Toaster />
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Expense Tracker
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Keep tabs on where your money goes.
            </p>
          </div>
          <Dialog
            open={dialogOpen}
            onOpenChange={(o) => {
              setDialogOpen(o);
              if (!o) setEditing(null);
            }}
          >
            <DialogTrigger asChild>
              <Button size="lg">
                <Plus className="mr-2 h-4 w-4" />
                Add expense
              </Button>
            </DialogTrigger>
            <ExpenseDialog
              key={editing?.id ?? "new"}
              initial={editing}
              onSave={handleSave}
            />
          </Dialog>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total spending
              </CardTitle>
              <Wallet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{fmt(total)}</div>
              <p className="mt-1 text-xs text-muted-foreground">
                Across {expenses.length} {expenses.length === 1 ? "entry" : "entries"}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Top category
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                {byCategory[0]?.[0] ?? "—"}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {byCategory[0] ? fmt(byCategory[0][1]) : "No spending yet"}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Categories used
              </CardTitle>
              <Tags className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{byCategory.length}</div>
              <p className="mt-1 text-xs text-muted-foreground">
                of {CATEGORIES.length} available
              </p>
            </CardContent>
          </Card>
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Expenses</CardTitle>
            </CardHeader>
            <CardContent>
              {sorted.length === 0 ? (
                <div className="rounded-lg border border-dashed py-12 text-center">
                  <p className="text-sm text-muted-foreground">
                    No expenses yet. Add your first one to get started.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {sorted.map((e) => (
                    <li
                      key={e.id}
                      className="flex items-center justify-between gap-4 py-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary">{e.category}</Badge>
                          <span className="text-xs text-muted-foreground">
                            {new Date(e.date).toLocaleDateString()}
                          </span>
                        </div>
                        {e.note && (
                          <p className="mt-1 truncate text-sm text-foreground">
                            {e.note}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-foreground">
                          {fmt(e.amount)}
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Edit expense"
                          onClick={() => {
                            setEditing(e);
                            setDialogOpen(true);
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Delete expense"
                          onClick={() => handleDelete(e.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>By category</CardTitle>
            </CardHeader>
            <CardContent>
              {byCategory.length === 0 ? (
                <p className="text-sm text-muted-foreground">No data yet.</p>
              ) : (
                <ul className="space-y-3">
                  {byCategory.map(([cat, amt]) => {
                    const pct = total ? (amt / total) * 100 : 0;
                    return (
                      <li key={cat}>
                        <div className="mb-1 flex justify-between text-sm">
                          <span className="font-medium text-foreground">{cat}</span>
                          <span className="text-muted-foreground">{fmt(amt)}</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-primary transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}

function ExpenseDialog({
  initial,
  onSave,
}: {
  initial: Expense | null;
  onSave: (data: Omit<Expense, "id">, id?: string) => void;
}) {
  const today = new Date().toISOString().slice(0, 10);
  const [amount, setAmount] = useState(initial ? String(initial.amount) : "");
  const [category, setCategory] = useState<string>(initial?.category ?? "Food");
  const [date, setDate] = useState(initial?.date ?? today);
  const [note, setNote] = useState(initial?.note ?? "");

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const amt = parseFloat(amount);
    if (!isFinite(amt) || amt <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    if (!date) {
      toast.error("Pick a date");
      return;
    }
    onSave(
      {
        amount: amt,
        category,
        date,
        note: note.trim().slice(0, 140),
      },
      initial?.id,
    );
  };

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{initial ? "Edit expense" : "Add expense"}</DialogTitle>
      </DialogHeader>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label>Category</Label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="note">Note</Label>
          <Input
            id="note"
            placeholder="Optional short note"
            maxLength={140}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
        <DialogFooter>
          <Button type="submit">{initial ? "Save changes" : "Add expense"}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
