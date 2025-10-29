import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShoppingCart, Package, Factory, Truck, AlertTriangle, DollarSign, Bell } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: stats, isLoading } = trpc.dashboard.stats.useQuery();
  const { data: notifications } = trpc.notifications.unread.useQuery();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardHeader><Skeleton className="h-4 w-24" /></CardHeader>
              <CardContent><Skeleton className="h-8 w-16" /></CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!stats) return <div className="text-center py-12"><p>ไม่สามารถโหลดข้อมูลได้</p></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Bell className="h-4 w-4" />
          <span>{stats.unreadNotifications} การแจ้งเตือนใหม่</span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">ยอดขายทั้งหมด</CardTitle>
            <DollarSign className="h-5 w-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">฿{stats.totalSales.toLocaleString()}</div>
            <p className="text-xs text-gray-500 mt-1">จากออร์เดอร์ที่ชำระแล้ว</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">ออร์เดอร์ทั้งหมด</CardTitle>
            <ShoppingCart className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalOrders}</div>
            <div className="flex gap-3 mt-2 text-xs">
              <span className="text-yellow-600">รอ: {stats.pendingOrders}</span>
              <span className="text-blue-600">ผลิต: {stats.productionOrders}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">ค้างชำระเงิน</CardTitle>
            <AlertTriangle className="h-5 w-5 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{stats.unpaidOrders}</div>
            <p className="text-xs text-gray-500 mt-1">ออร์เดอร์ที่ยังไม่ได้ชำระ</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">สต็อกใกล้หมด</CardTitle>
            <Package className="h-5 w-5 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.lowStockProducts + stats.lowStockMaterials}</div>
            <div className="flex gap-3 mt-2 text-xs">
              <span>สินค้า: {stats.lowStockProducts}</span>
              <span>วัตถุดิบ: {stats.lowStockMaterials}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="cursor-pointer hover:shadow-lg" onClick={() => window.location.href = '/orders'}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base">ฝ่ายขาย</CardTitle>
            <ShoppingCart className="h-6 w-6 text-blue-600" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">จัดการลูกค้า สินค้า และออร์เดอร์</p>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg" onClick={() => window.location.href = '/production'}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base">ฝ่ายผลิต</CardTitle>
            <Factory className="h-6 w-6 text-green-600" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">จัดการวัตถุดิบและใบสั่งผลิต</p>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg" onClick={() => window.location.href = '/deliveries'}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base">ฝ่ายจัดส่ง</CardTitle>
            <Truck className="h-6 w-6 text-orange-600" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">จัดการการจัดส่งและ Tracking</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
