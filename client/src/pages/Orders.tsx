import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";

export default function Orders() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { data: orders, isLoading } = trpc.orders.list.useQuery();
  
  const canCreateOrder = user?.role === 'admin' || (user?.role === 'sales' && (user as any)?.canCreateOrder);

  if (isLoading) return <div className="text-center py-12">กำลังโหลด...</div>;

  const getStatusBadge = (status: string) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800",
      production: "bg-blue-100 text-blue-800",
      delivered: "bg-green-100 text-green-800",
      cancelled: "bg-red-100 text-red-800",
    };
    const labels = {
      pending: "รอดำเนินการ",
      production: "กำลังผลิต",
      delivered: "จัดส่งแล้ว",
      cancelled: "ยกเลิก",
    };
    return (
      <span className={`px-2 py-1 rounded text-xs font-medium ${colors[status as keyof typeof colors]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">จัดการออร์เดอร์</h1>
        {canCreateOrder ? (
          <Button onClick={() => toast.info("ฟีเจอร์กำลังพัฒนา")}>
            <Plus className="h-4 w-4 mr-2" /> สร้างออร์เดอร์
          </Button>
        ) : (
          <div className="text-sm text-red-600 font-medium">ไม่มีสิทธิ์สร้างออร์เดอร์</div>
        )}
      </div>

      <div className="space-y-4">
        {orders?.map((order) => (
          <Card key={order.id} className="cursor-pointer hover:shadow-lg" onClick={() => setLocation(`/orders/${order.id}`)}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>ออร์เดอร์ {order.orderNumber}</CardTitle>
                  <p className="text-sm text-gray-500 mt-1">
                    {new Date(order.orderDate).toLocaleDateString("th-TH")}
                  </p>
                </div>
                {getStatusBadge(order.status)}
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-600">ยอดรวม</p>
                  <p className="text-2xl font-bold text-green-600">฿{parseFloat(order.totalAmount).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">สถานะชำระเงิน</p>
                  <p className={`font-semibold ${order.paymentStatus === "paid" ? "text-green-600" : "text-orange-600"}`}>
                    {order.paymentStatus === "paid" ? "ชำระแล้ว" : "ยังไม่ชำระ"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {orders?.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          ยังไม่มีออร์เดอร์
        </div>
      )}
    </div>
  );
}
