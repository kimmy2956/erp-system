import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";
import { useState } from "react";
import { Edit2, Trash2, Plus } from "lucide-react";

export default function EmployeeManagement() {
  const { user } = useAuth();
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editData, setEditData] = useState<any>({});

  // ตรวจสอบสิทธิ์ Admin
  if (user?.role !== "admin") {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 font-semibold">ไม่มีสิทธิ์เข้าถึงหน้านี้</p>
      </div>
    );
  }

  const { data: allUsers, isLoading, refetch } = trpc.admin.getAllUsers.useQuery();
  const updateUserMutation = trpc.admin.updateUser.useMutation({
    onSuccess: () => {
      toast.success("อัปเดตข้อมูลพนักงานสำเร็จ");
      setEditingId(null);
      refetch();
    },
    onError: (error) => {
      toast.error("เกิดข้อผิดพลาด: " + error.message);
    },
  });

  const deleteUserMutation = trpc.admin.deleteUser.useMutation({
    onSuccess: () => {
      toast.success("ลบพนักงานสำเร็จ");
      refetch();
    },
    onError: (error) => {
      toast.error("เกิดข้อผิดพลาด: " + error.message);
    },
  });

  const filteredUsers = selectedDepartment === "all" 
    ? allUsers 
    : allUsers?.filter(u => u.department === selectedDepartment);

  const getRoleBadge = (role: string) => {
    const colors: Record<string, string> = {
      admin: "bg-red-100 text-red-800",
      sales: "bg-blue-100 text-blue-800",
      production: "bg-green-100 text-green-800",
      delivery: "bg-orange-100 text-orange-800",
      user: "bg-gray-100 text-gray-800",
    };
    const labels: Record<string, string> = {
      admin: "แอดมิน",
      sales: "ฝ่ายขาย",
      production: "ฝ่ายผลิต",
      delivery: "ฝ่ายจัดส่ง",
      user: "ผู้ใช้ทั่วไป",
    };
    return (
      <span className={`px-2 py-1 rounded text-xs font-medium ${colors[role] || colors.user}`}>
        {labels[role] || role}
      </span>
    );
  };

  if (isLoading) return <div className="text-center py-12">กำลังโหลด...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">จัดการพนักงาน</h1>
        <Button onClick={() => toast.info("ฟีเจอร์กำลังพัฒนา")}>
          <Plus className="h-4 w-4 mr-2" /> เพิ่มพนักงาน
        </Button>
      </div>

      <div className="flex gap-2">
        <Button 
          variant={selectedDepartment === "all" ? "default" : "outline"}
          onClick={() => setSelectedDepartment("all")}
        >
          ทั้งหมด
        </Button>
        <Button 
          variant={selectedDepartment === "sales" ? "default" : "outline"}
          onClick={() => setSelectedDepartment("sales")}
        >
          ฝ่ายขาย
        </Button>
        <Button 
          variant={selectedDepartment === "production" ? "default" : "outline"}
          onClick={() => setSelectedDepartment("production")}
        >
          ฝ่ายผลิต
        </Button>
        <Button 
          variant={selectedDepartment === "delivery" ? "default" : "outline"}
          onClick={() => setSelectedDepartment("delivery")}
        >
          ฝ่ายจัดส่ง
        </Button>
      </div>

      <div className="space-y-4">
        {filteredUsers?.map((employee) => (
          <Card key={employee.id} className="hover:shadow-lg">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>{employee.name}</CardTitle>
                  <p className="text-sm text-gray-500 mt-1">{employee.email}</p>
                </div>
                <div className="flex gap-2">
                  {getRoleBadge(employee.role)}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-sm text-gray-600">ฝ่าย</p>
                  <p className="font-semibold">{employee.department || "-"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">สถานะ</p>
                  <p className="font-semibold">{employee.isActive ? "ใช้งาน" : "ปิดใช้งาน"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">สิทธิ์สร้างออร์เดอร์</p>
                  <p className="font-semibold">{employee.canCreateOrder ? "✓" : "✗"}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">สิทธิ์ดูข้อมูลทั้งหมด</p>
                  <p className="font-semibold">{employee.canViewAllData ? "✓" : "✗"}</p>
                </div>
              </div>

              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => {
                    setEditingId(employee.id);
                    setEditData(employee);
                  }}
                >
                  <Edit2 className="h-4 w-4 mr-1" /> แก้ไข
                </Button>
                <Button 
                  size="sm" 
                  variant="destructive"
                  onClick={() => {
                    if (confirm("ยืนยันการลบพนักงาน?")) {
                      deleteUserMutation.mutate({ id: employee.id });
                    }
                  }}
                >
                  <Trash2 className="h-4 w-4 mr-1" /> ลบ
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredUsers?.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-gray-500">ไม่พบพนักงาน</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
