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
      { title: "Quản lý chi tiêu — Theo dõi chi tiêu cá nhân" },
      {
        name: "description",
        content:
          "Ứng dụng quản lý chi tiêu cá nhân đơn giản. Thêm chi tiêu, xem tổng và phân loại theo danh mục.",
      },
      { property: "og:title", content: "Quản lý chi tiêu" },
      {
        property: "og:description",
        content: "Theo dõi chi tiêu cá nhân theo danh mục với giao diện gọn gàng.",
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
  "Ăn uống",
  "Di chuyển",
  "Mua sắm",
  "Hóa đơn & Tiện ích",
  "Khác",
] as const;

const STORAGE_KEY = "expense-tracker:v1";

const fmtVND = (n: number) =>
  `${Math.round(n).toLocaleString("vi-VN")} đ`;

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
      toast.success("Đã cập nhật chi tiêu");
    } else {
      setExpenses((prev) => [
        ...prev,
        { ...data, id: crypto.randomUUID() },
      ]);
      toast.success("Đã thêm chi tiêu");
    }
    setEditing(null);
    setDialogOpen(false);
  };

  const handleDelete = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    toast.success("Đã xóa chi tiêu");
  };

  return (
    <div className="min-h-screen bg-background">
      <Toaster />
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Quản lý chi tiêu
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Theo dõi xem tiền của bạn đi đâu.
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
                Thêm chi tiêu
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
                Tổng chi tiêu
              </CardTitle>
              <Wallet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{fmtVND(total)}</div>
              <p className="mt-1 text-xs text-muted-foreground">
                Trên {expenses.length} {expenses.length === 1 ? "mục" : "mục"}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Danh mục cao nhất
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">
                {byCategory[0]?.[0] ?? "—"}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {byCategory[0] ? fmtVND(byCategory[0][1]) : "Chưa có chi tiêu"}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Danh mục đã dùng
              </CardTitle>
              <Tags className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{byCategory.length}</div>
              <p className="mt-1 text-xs text-muted-foreground">
                trên {CATEGORIES.length} danh mục
              </p>
            </CardContent>
          </Card>
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Chi tiêu</CardTitle>
            </CardHeader>
            <CardContent>
              {sorted.length === 0 ? (
                <div className="rounded-lg border border-dashed py-12 text-center">
                  <p className="text-sm text-muted-foreground">
                    Chưa có chi tiêu nào. Thêm mục đầu tiên để bắt đầu.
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
                            {new Date(e.date).toLocaleDateString("vi-VN")}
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
                          {fmtVND(e.amount)}
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Sửa chi tiêu"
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
                          aria-label="Xóa chi tiêu"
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
              <CardTitle>Theo danh mục</CardTitle>
            </CardHeader>
            <CardContent>
              {byCategory.length === 0 ? (
                <p className="text-sm text-muted-foreground">Chưa có dữ liệu.</p>
              ) : (
                <ul className="space-y-3">
                  {byCategory.map(([cat, amt]) => {
                    const pct = total ? (amt / total) * 100 : 0;
                    return (
                      <li key={cat}>
                        <div className="mb-1 flex justify-between text-sm">
                          <span className="font-medium text-foreground">{cat}</span>
                          <span className="text-muted-foreground">{fmtVND(amt)}</span>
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
  const formatGroups = (digits: string) =>
    digits ? Number(digits).toLocaleString("vi-VN") : "";
  const [amount, setAmount] = useState(
    initial ? formatGroups(String(Math.round(initial.amount))) : "",
  );
  const [category, setCategory] = useState<string>(initial?.category ?? CATEGORIES[0]);
  const [date, setDate] = useState(initial?.date ?? today);
  const [note, setNote] = useState(initial?.note ?? "");

  const handleAmountChange = (v: string) => {
    const digits = v.replace(/\D/g, "");
    setAmount(formatGroups(digits));
  };

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const digits = amount.replace(/\D/g, "");
    const amt = parseFloat(digits);
    if (!isFinite(amt) || amt <= 0) {
      toast.error("Vui lòng nhập số tiền hợp lệ");
      return;
    }
    if (!date) {
      toast.error("Vui lòng chọn ngày");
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
        <DialogTitle>{initial ? "Sửa chi tiêu" : "Thêm chi tiêu"}</DialogTitle>
      </DialogHeader>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="amount">Số tiền (đ)</Label>
            <Input
              id="amount"
              type="text"
              inputMode="numeric"
              placeholder="0"
              value={amount}
              onChange={(e) => handleAmountChange(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="date">Ngày</Label>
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
          <Label>Danh mục</Label>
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
          <Label htmlFor="note">Ghi chú</Label>
          <Input
            id="note"
            placeholder="Ghi chú ngắn (tùy chọn)"
            maxLength={140}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
        <DialogFooter>
          <Button type="submit">{initial ? "Lưu thay đổi" : "Thêm chi tiêu"}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
