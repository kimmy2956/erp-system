import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package } from "lucide-react";

export default function Materials() {
  const { data: materials, isLoading } = trpc.materials.list.useQuery();
  
  if (isLoading) return <div className="text-center py-12">กำลังโหลด...</div>;
  
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">จัดการวัตถุดิบ</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {materials?.map((material) => (
          <Card key={material.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{material.name}</CardTitle>
                  <p className="text-sm text-gray-500 mt-1">รหัส: {material.code}</p>
                </div>
                <Package className="h-8 w-8 text-green-600" />
              </div>
            </CardHeader>
            <CardContent>
              <p className={`text-lg font-semibold ${parseFloat(material.stock) <= parseFloat(material.minStock) ? "text-red-600" : "text-gray-900"}`}>
                คงเหลือ: {material.stock} {material.unit}
              </p>
              <p className="text-sm text-gray-500 mt-1">ขั้นต่ำ: {material.minStock} {material.unit}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      {materials?.length === 0 && <div className="text-center py-12 text-gray-500">ยังไม่มีวัตถุดิบ</div>}
    </div>
  );
}