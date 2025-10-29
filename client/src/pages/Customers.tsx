import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function Customers() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<any>(null);
  
  const { data: customers, isLoading, refetch } = trpc.customers.list.useQuery();
  const createMutation = trpc.customers.create.useMutation({
    onSuccess: () => {
      toast.success("เพิ่มลูกค้าสำเร็จ");
      refetch();
      setIsDialogOpen(false);
    },
  });
  const updateMutation = trpc.customers.update.useMutation({
    onSuccess: () => {
      toast.success("อัปเดตลูกค้าสำเร็จ");
      refetch();
      setIsDialogOpen(false);
      setEditingCustomer(null);
    },
  });
  const deleteMutation = trpc.customers.delete.useMutation({
    onSuccess: () => {
      toast.success("ลบลูกค้าสำเร็จ");
      refetch();
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name") as string,
      address: formData.get("address") as string,
      phone: formData.get("phone") as string,
      email: formData.get("email") as string,
    };

    if (editingCustomer) {
      updateMutation.mutate({ id: editingCustomer.id, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  const filteredCustomers = customers?.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) return <div className="text-center py-12">กำลังโหลด...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">จัดการลูกค้า</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingCustomer(null)}>
              <Plus className="h-4 w-4 mr-2" /> เพิ่มลูกค้า
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingCustomer ? "แก้ไขลูกค้า" : "เพิ่มลูกค้าใหม่"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">ชื่อลูกค้า *</Label>
                <Input id="name" name="name" defaultValue={editingCustomer?.name} required />
              </div>
              <div>
                <Label htmlFor="address">ที่อยู่</Label>
                <Input id="address" name="address" defaultValue={editingCustomer?.address} />
              </div>
              <div>
                <Label htmlFor="phone">เบอร์โทร</Label>
                <Input id="phone" name="phone" defaultValue={editingCustomer?.phone} />
              </div>
              <div>
                <Label htmlFor="email">อีเมล</Label>
                <Input id="email" name="email" type="email" defaultValue={editingCustomer?.email} />
              </div>
              <Button type="submit" className="w-full">
                {editingCustomer ? "อัปเดต" : "เพิ่มลูกค้า"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
        <Input
          placeholder="ค้นหาลูกค้า..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredCustomers?.map((customer) => (
          <Card key={customer.id}>
            <CardHeader>
              <CardTitle className="text-lg">{customer.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                {customer.address && <p className="text-gray-600">📍 {customer.address}</p>}
                {customer.phone && <p className="text-gray-600">📞 {customer.phone}</p>}
                {customer.email && <p className="text-gray-600">📧 {customer.email}</p>}
              </div>
              <div className="flex gap-2 mt-4">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEditingCustomer(customer);
                    setIsDialogOpen(true);
                  }}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (confirm("ต้องการลบลูกค้านี้?")) {
                      deleteMutation.mutate({ id: customer.id });
                    }
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredCustomers?.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          ไม่พบลูกค้า
        </div>
      )}
    </div>
  );
}
