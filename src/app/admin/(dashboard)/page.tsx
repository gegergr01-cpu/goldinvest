import { getTranslations, getLocale } from 'next-intl/server';
import { getDashboardStats } from '@/actions/dashboard';
import DashboardChart from '@/components/admin/DashboardChart';
import Link from 'next/link';
import { getCachedSettings } from '@/lib/cache';
import { formatPriceNumber, defaultCurrencyOptions } from '@/lib/formatPrice';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const t = await getTranslations('AdminDashboard');
  const tOrders = await getTranslations('AdminOrders');
  const locale = await getLocale();
  const stats = await getDashboardStats();

  const settingsMap = await getCachedSettings();
  
  const currencyOptions = {
    currencySymbol: settingsMap.currencySymbol || defaultCurrencyOptions.currencySymbol,
    currencyPosition: (settingsMap.currencyPosition as any) || defaultCurrencyOptions.currencyPosition,
    thousandSeparator: settingsMap.thousandSeparator !== undefined ? settingsMap.thousandSeparator : defaultCurrencyOptions.thousandSeparator,
    decimalSeparator: settingsMap.decimalSeparator || defaultCurrencyOptions.decimalSeparator,
    taxIncludedInPrice: settingsMap.TAX_INCLUDED_IN_PRICE === 'true',
    defaultVatRate: Number(settingsMap.DEFAULT_VAT_RATE) || 20,
  };

  const formatPrice = (amount: number) => {
    return formatPriceNumber(amount, currencyOptions);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
        <p className="text-sm text-gray-500 mt-1">{t('subtitle')}</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Revenue */}
        <div className="admin-luxury-card p-6">
          <p className="text-sm font-medium text-[#4A3F2E] mb-3">{t('revenue')}</p>
          <p className="text-3xl font-bold text-[#231E16] tracking-tight">{formatPrice(stats.totalRevenue)}</p>
          <p className="text-xs text-[#6B5D47] mt-2">{t("total_revenue")}</p>
        </div>

        {/* Orders */}
        <div className="admin-luxury-card p-6">
          <p className="text-sm font-medium text-[#4A3F2E] mb-3">{t('orders')}</p>
          <p className="text-3xl font-bold text-[#231E16] tracking-tight">{stats.totalOrdersCount}</p>
          <p className="text-xs text-[#6B5D47] mt-2">{t("validated_orders")}</p>
        </div>

        {/* Customers */}
        <div className="admin-luxury-card p-6">
          <p className="text-sm font-medium text-[#4A3F2E] mb-3">{t('customers')}</p>
          <p className="text-3xl font-bold text-[#231E16] tracking-tight">{stats.totalCustomers}</p>
          <p className="text-xs text-[#6B5D47] mt-2">{t('registered_customers')}</p>
        </div>

        {/* AOV */}
        <div className="admin-luxury-card p-6">
          <p className="text-sm font-medium text-[#4A3F2E] mb-3">{t('aov')}</p>
          <p className="text-3xl font-bold text-[#231E16] tracking-tight">{formatPrice(stats.averageOrderValue)}</p>
          <p className="text-xs text-[#6B5D47] mt-2">{t('avg_spend')}</p>
        </div>
      </div>

      {/* Chart & Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* Graph */}
        <div className="lg:col-span-2 admin-luxury-card p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-base font-bold text-[#231E16]">{t("sales_last_30_days")}</h2>
          </div>
          <div className="h-[300px] w-full">
            <DashboardChart data={stats.salesData} />
          </div>
        </div>

        {/* Recent Orders List */}
        <div className="admin-luxury-card p-6 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-base font-bold text-[#231E16]">{t('latest_orders')}</h2>
            <Link href="/admin/orders" className="text-xs font-semibold text-[#9E5A1D] hover:text-[#231E16] transition-colors">{t('view_all')}</Link>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {stats.latestOrders.length === 0 ? (
              <div className="flex items-center justify-center h-full text-sm text-gray-500">
                {t('no_recent_orders')}
              </div>
            ) : (
              <ul className="space-y-4">
                {stats.latestOrders.map((order) => (
                  <li key={order.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition border border-transparent hover:border-gray-100">
                    <div className="flex flex-col">
                      <span className="font-semibold text-sm text-gray-900">#{order.id.slice(-6).toUpperCase()}</span>
                      <span className="text-xs text-gray-500">{order.user.email}</span>
                      <span className="text-xs text-gray-500 mt-0.5">{new Date(order.createdAt).toLocaleDateString(locale)}</span>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="font-bold text-sm text-gray-900">{formatPrice(order.total)}</span>
                      <span className="text-xs text-gray-500">{order._count.orderItems} {t('articles')}</span>
                      <span className={`mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        order.status === 'DELIVERED' ? 'bg-green-100 text-green-700' : 
                        order.status === 'CANCELLED' ? 'bg-red-100 text-red-700' : 
                        order.status === 'SHIPPED' ? 'bg-blue-100 text-blue-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {tOrders(`status_${order.status.toLowerCase()}`)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
