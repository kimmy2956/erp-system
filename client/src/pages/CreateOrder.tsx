import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";
import { useState } from "react";
import { useLocation } from "wouter";
import { Plus, Trash2 } from "lucide-react";

interface OrderItem {
  productId: number;
  quantity: number;
  price: string;
  subtotal: string;
}

export default function CreateOrder() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [customerId, setCustomerId] = useState<number | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [quantity, setQuantity] = useState("1");
  const [notes, setNotes] = useState("");

  const canCreateOrder = user?.role === 'admin' || (user?.role === 'sales' && (user as any)?.canCreateOrder);
  
  if (!canCreateOrder) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 font-semibold">ไม่มีสิทธิ์สร้างออร์เดอร์</p>
      </div>
    );
  }

  const { data: customers } = trpc.customers.list.useQuery();
  const { data: products } = trpc.products.list.useQuery();
  const createOrderMutation = trpc.orders.create.useMutation({
    onSuccess: (data) => {
      toast.success("สร้างออร์เดอร์สำเร็จ");
      setLocation(`/orders/${data.orderId}`);
    },
    onError: (error) => {
      toast.error("เกิดข้อผิดพลาด: " + error.message);
    },
  });

  const handleAddItem = () => {
    if (!selectedProductId || !quantity) {
      toast.error("กรุณาเลือกสินค้าและจำนวน");
      return;
    }

    const product = products?.find(p => p.id === selectedProductId);
    if (!product) {
      toast.error("ไม่พบสินค้า");
      return;
    }

    const price = product.price;
    const subtotal = (parseFloat(price) * parseFloat(quantity)).toString();

    setItems([...items, {
      productId: selectedProductId,
      quantity: parseFloat(quantity),
      price,
      subtotal,
    }]);

    setSelectedProductId(null);
    setQuantity("1");
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const totalAmount = items.reduce((sum, item) => sum + parseFloat(item.subtotal), 0).toString();

  const handleSubmit = async () => {
    if (!customerId) {
      toast.error("กรุณาเลือกลูกค้า");
      return;
    }

    if (items.length === 0) {
      toast.error("กรุณาเพิ่มสินค้าอย่างน้อย 1 รายการ");
      return;
    }

    const orderNumber = `ORD-${Date.now()}`;


    createOrderMutation.mutate({
      orderNumber,
      customerId,
      totalAmount,
      notes,
      items,
    });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">สร้างออร์เดอร์ใหม่</h1>

      <Card>
        <CardHeader>
          <CardTitle>ข้อมูลออร์เดอร์</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">ลูกค้า</label>
            <select
              value={customerId || ""}
              onChange={(e) => setCustomerId(parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">-- เลือกลูกค้า --</option>
              {customers?.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">หมายเหตุ</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              rows={3}
              placeholder="หมายเหตุเพิ่มเติม"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>รายการสินค้า</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <select
              value={selectedProductId || ""}
              onChange={(e) => setSelectedProductId(parseInt(e.target.value))}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">-- เลือกสินค้า --</option>
              {products?.map(p => (
                <option key={p.id} value={p.id}>{p.name} (฿{p.price})</option>
              ))}
            </select>
            <Input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="จำนวน"
              className="w-24"
              min="1"
            />
            <Button onClick={handleAddItem}>
              <Plus className="h-4 w-4 mr-1" /> เพิ่ม
            </Button>
          </div>

          {items.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-3 py-2 text-left">สินค้า</th>
                    <th className="px-3 py-2 text-right">จำนวน</th>
                    <th className="px-3 py-2 text-right">ราคา</th>
                    <th className="px-3 py-2 text-right">รวม</th>
                    <th className="px-3 py-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, idx) => {
                    const product = products?.find(p => p.id === item.productId);
                    return (
                      <tr key={idx} className="border-b">
                        <td className="px-3 py-2">{product?.name}</td>
                        <td className="px-3 py-2 text-right">{item.quantity}</td>
                        <td className="px-3 py-2 text-right">฿{item.price}</td>
                        <td className="px-3 py-2 text-right">฿{parseFloat(item.subtotal).toFixed(2)}</td>
                        <td className="px-3 py-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleRemoveItem(idx)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="text-right text-lg font-bold">
            รวมทั้งสิ้น: ฿{parseFloat(totalAmount).toFixed(2)}
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-2">
        <Button onClick={handleSubmit} disabled={createOrderMutation.isPending}>
          {createOrderMutation.isPending ? "กำลังสร้าง..." : "สร้างออร์เดอร์"}
        </Button>
        <Button variant="outline" onClick={() => setLocation("/orders")}>
          ยกเลิก
        </Button>
      </div>
    </div>
  );
}
