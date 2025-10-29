import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Truck } from "lucide-react";

export default function Deliveries() {
  const { data: deliveries, isLoading } = trpc.deliveries.list.useQuery();
  
  if (isLoading) return <div className="text-center py-12">กำลังโหลด...</div>;
  
  const getStatusBadge = (status: string) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800",
      shipping: "bg-blue-100 text-blue-800",
      delivered: "bg-green-100 text-green-800",
    };
    const labels = {
      pending: "รอจัดส่ง",
      shipping: "กำลังจัดส่ง",
      delivered: "จัดส่งแล้ว",
    };
    return (
      <span className={`px-2 py-1 rounded text-xs font-medium ${colors[status as keyof typeof colors]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    );
  };
  
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">จัดการการจัดส่ง</h1>
      <div className="space-y-4">
        {deliveries?.map((delivery) => (
          <Card key={delivery.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>ใบส่งสินค้า {delivery.deliveryNumber}</CardTitle>
                  <p className="text-sm text-gray-500 mt-1">{delivery.carrier || "ยังไม่ระบุขนส่ง"}</p>
                </div>
                {getStatusBadge(delivery.status)}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {delivery.trackingNumber && (
                  <p className="text-sm"><span className="font-semibold">Tracking:</span> {delivery.trackingNumber}</p>
                )}
                <p className="text-sm text-gray-600">📍 {delivery.deliveryAddress}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      {deliveries?.length === 0 && <div className="text-center py-12 text-gray-500">ยังไม่มีการจัดส่ง</div>}
    </div>
  );
}