import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Factory } from "lucide-react";

export default function Production() {
  const { data: productions, isLoading } = trpc.production.list.useQuery();
  
  if (isLoading) return <div className="text-center py-12">กำลังโหลด...</div>;
  
  const getStatusBadge = (status: string) => {
    const colors = {
      waiting: "bg-yellow-100 text-yellow-800",
      producing: "bg-blue-100 text-blue-800",
      completed: "bg-green-100 text-green-800",
    };
    const labels = {
      waiting: "รอผลิต",
      producing: "กำลังผลิต",
      completed: "เสร็จสิ้น",
    };
    return (
      <span className={`px-2 py-1 rounded text-xs font-medium ${colors[status as keyof typeof colors]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    );
  };
  
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">จัดการใบสั่งผลิต</h1>
      <div className="space-y-4">
        {productions?.map((prod) => (
          <Card key={prod.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>ใบสั่งผลิต {prod.productionNumber}</CardTitle>
                  <p className="text-sm text-gray-500 mt-1">
                    ครบกำหนด: {new Date(prod.dueDate).toLocaleDateString("th-TH")}
                  </p>
                </div>
                {getStatusBadge(prod.status)}
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between">
                <div>
                  <p className="text-sm text-gray-600">จำนวนที่ต้องผลิต</p>
                  <p className="text-xl font-bold">{prod.quantity} ชิ้น</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">ผลิตได้</p>
                  <p className="text-xl font-bold text-green-600">{prod.producedQuantity} ชิ้น</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      {productions?.length === 0 && <div className="text-center py-12 text-gray-500">ยังไม่มีใบสั่งผลิต</div>}
    </div>
  );
}