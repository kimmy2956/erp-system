import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import { 
  ShoppingCart, 
  Factory, 
  Truck, 
  BarChart3, 
  Package, 
  Users,
  ArrowRight
} from "lucide-react";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">กำลังโหลด...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    setLocation("/dashboard");
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            {APP_LOGO && <img src={APP_LOGO} alt={APP_TITLE} className="h-8 w-8" />}
            <h1 className="text-xl font-bold text-gray-900">{APP_TITLE}</h1>
          </div>
          <Button asChild>
            <a href={getLoginUrl()}>เข้าสู่ระบบ</a>
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center max-w-4xl mx-auto">
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            ระบบบริหารจัดการธุรกิจ<br />แบบครบวงจร
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            เชื่อมโยงทุกฝ่ายในองค์กร ตั้งแต่ฝ่ายขาย ฝ่ายผลิต ไปจนถึงฝ่ายจัดส่ง<br />
            ด้วยระบบที่ออกแบบมาเพื่อเพิ่มประสิทธิภาพและลดความผิดพลาด
          </p>
          <div className="flex gap-4 justify-center">
            <Button size="lg" asChild>
              <a href={getLoginUrl()}>
                เริ่มใช้งานฟรี <ArrowRight className="ml-2 h-5 w-5" />
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20">
        <h3 className="text-3xl font-bold text-center text-gray-900 mb-12">
          ฟีเจอร์หลัก
        </h3>
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Sales */}
          <div className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow">
            <div className="w-14 h-14 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <ShoppingCart className="h-7 w-7 text-blue-600" />
            </div>
            <h4 className="text-xl font-semibold text-gray-900 mb-3">ฝ่ายขาย</h4>
            <ul className="text-gray-600 space-y-2">
              <li className="flex items-start gap-2">
                <Users className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <span>จัดการลูกค้าและออร์เดอร์</span>
              </li>
              <li className="flex items-start gap-2">
                <Package className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <span>ออกใบเสนอราคาและใบแจ้งหนี้</span>
              </li>
              <li className="flex items-start gap-2">
                <BarChart3 className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <span>รายงานยอดขายและสต็อก</span>
              </li>
            </ul>
          </div>

          {/* Production */}
          <div className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow">
            <div className="w-14 h-14 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <Factory className="h-7 w-7 text-green-600" />
            </div>
            <h4 className="text-xl font-semibold text-gray-900 mb-3">ฝ่ายผลิต</h4>
            <ul className="text-gray-600 space-y-2">
              <li className="flex items-start gap-2">
                <Package className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                <span>จัดการวัตถุดิบและสต็อก</span>
              </li>
              <li className="flex items-start gap-2">
                <Factory className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                <span>ติดตามสถานะการผลิต</span>
              </li>
              <li className="flex items-start gap-2">
                <BarChart3 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                <span>รายงานผลการผลิต</span>
              </li>
            </ul>
          </div>

          {/* Delivery */}
          <div className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-shadow">
            <div className="w-14 h-14 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
              <Truck className="h-7 w-7 text-orange-600" />
            </div>
            <h4 className="text-xl font-semibold text-gray-900 mb-3">ฝ่ายจัดส่ง</h4>
            <ul className="text-gray-600 space-y-2">
              <li className="flex items-start gap-2">
                <Truck className="h-5 w-5 text-orange-600 mt-0.5 flex-shrink-0" />
                <span>จัดการการจัดส่งและ Tracking</span>
              </li>
              <li className="flex items-start gap-2">
                <Package className="h-5 w-5 text-orange-600 mt-0.5 flex-shrink-0" />
                <span>ออกใบส่งสินค้า</span>
              </li>
              <li className="flex items-start gap-2">
                <BarChart3 className="h-5 w-5 text-orange-600 mt-0.5 flex-shrink-0" />
                <span>รายงานการจัดส่ง</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl shadow-2xl p-12 text-center text-white max-w-4xl mx-auto">
          <h3 className="text-3xl font-bold mb-4">
            พร้อมเริ่มต้นใช้งานแล้วหรือยัง?
          </h3>
          <p className="text-xl mb-8 text-blue-100">
            เข้าสู่ระบบและเริ่มบริหารจัดการธุรกิจของคุณได้ทันที
          </p>
          <Button size="lg" variant="secondary" asChild>
            <a href={getLoginUrl()}>
              เข้าสู่ระบบตอนนี้ <ArrowRight className="ml-2 h-5 w-5" />
            </a>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-white/80 backdrop-blur-sm mt-20">
        <div className="container mx-auto px-4 py-8 text-center text-gray-600">
          <p>&copy; 2025 {APP_TITLE}. สร้างด้วย Manus Platform</p>
          <div className="mt-4 text-sm space-y-1">
            <p className="font-semibold text-gray-700">พัฒนาโดย ธันยรัศมิ์ ประภาจิรสกุล</p>
            <p className="text-gray-500">ฝ่ายขาย บริษัท บางกอกเพรสพาร์ส จำกัด สาขาที่ 1</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
