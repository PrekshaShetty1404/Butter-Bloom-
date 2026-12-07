import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  IndianRupee,
  Package,
  ShoppingCart,
  Tags,
  Users,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  fetchDashboardExtraCounts,
  fetchDashboardReports,
  fetchDashboardSummary,
} from '../../services/dashboardService';
import { formatCurrency, formatDate, titleCaseEnum } from '../../lib/formatters';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorBanner,
  LoadingSpinner,
  PageHeader,
} from '../../components/common/UI';

function StatTile({ icon: Icon, label, value, hint, tone = 'blush' }) {
  const iconStyles =
    tone === 'warning'
      ? 'bg-[#9A641F]/12 text-[#7D4F15]'
      : tone === 'success'
        ? 'bg-[#47745B]/12 text-[#355A45]'
        : tone === 'error'
          ? 'bg-[#A33D42]/12 text-error'
          : 'bg-pink-pale text-brand-deep-rose';

  return (
    <Card padding="p-4 sm:p-5">
      <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${iconStyles}`}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-xs font-medium text-brand-muted">{label}</p>
      <p className="mt-1 font-display text-2xl font-semibold text-brand-cocoa sm:text-3xl">{value}</p>
      {hint && <p className="mt-1 text-[11px] text-brand-muted/85">{hint}</p>}
    </Card>
  );
}

export function DashboardPage() {
  const { profile } = useAuth();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [granularity, setGranularity] = useState('day');
  const [summary, setSummary] = useState(null);
  const [reports, setReports] = useState(null);
  const [extras, setExtras] = useState({ totalCategories: 0, totalCustomers: 0, recentOrders: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [sumData, repData, extraData] = await Promise.all([
        fetchDashboardSummary({ startDate: startDate || null, endDate: endDate || null }),
        fetchDashboardReports({
          startDate: startDate || null,
          endDate: endDate || null,
          granularity,
        }),
        fetchDashboardExtraCounts(),
      ]);
      setSummary(sumData);
      setReports(repData);
      setExtras(extraData);
    } catch (err) {
      setError(err.message || 'Unable to load dashboard statistics.');
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate, granularity]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const salesSeries = reports?.sales_series || [];
  const bestSellers = reports?.best_selling_products || [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Overview"
        title="Dashboard"
        description="Live Butter & Bloom store performance calculated strictly from persisted database records."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              aria-label="Filter start date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="h-10 rounded-lg border border-brand-border bg-white px-3 text-xs text-brand-ink"
            />
            <span className="text-xs text-brand-muted">to</span>
            <input
              type="date"
              aria-label="Filter end date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="h-10 rounded-lg border border-brand-border bg-white px-3 text-xs text-brand-ink"
            />
            {(startDate || endDate) && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setStartDate('');
                  setEndDate('');
                }}
              >
                Clear
              </Button>
            )}
          </div>
        }
      />

      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-pink-soft bg-pink-pale/70 p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-deep-rose">
            Welcome Back
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-brand-cocoa sm:text-3xl">
            Manage your bakery with clarity.
          </h2>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-brand-muted sm:text-sm">
            Signed in as <span className="font-semibold text-brand-cocoa">{profile?.email}</span>.
            Pending or failed payments are excluded from collected revenue.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/products/add">
            <Button size="sm">Add Product</Button>
          </Link>
          <Link to="/categories/add">
            <Button variant="secondary" size="sm">
              Add Category
            </Button>
          </Link>
        </div>
      </div>

      <ErrorBanner error={error} onRetry={loadDashboard} />

      {loading ? (
        <LoadingSpinner label="Aggregating live store statistics..." />
      ) : (
        <>
          {/* Revenue & Financial Breakdown */}
          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-brand-muted">
              Financial Summary (Selected Period)
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <StatTile
                icon={IndianRupee}
                label="Amount Collected"
                value={formatCurrency(summary?.amount_collected)}
                hint="Confirmed paid amounts only"
                tone="success"
              />
              <StatTile
                icon={ShoppingCart}
                label="Order Value"
                value={formatCurrency(summary?.total_order_value)}
                hint="Excludes cancelled/rejected"
              />
              <StatTile
                icon={Clock}
                label="Outstanding"
                value={formatCurrency(summary?.outstanding_amount)}
                hint="Unpaid / pending balance"
                tone="warning"
              />
              <StatTile
                icon={Tags}
                label="Discounts"
                value={formatCurrency(summary?.total_discounts)}
                hint="Coupons & price rules"
              />
              <StatTile
                icon={BarChart3}
                label="Tax Recorded"
                value={formatCurrency(summary?.total_tax)}
                hint="Historical order tax"
              />
              <StatTile
                icon={XCircle}
                label="Refunded"
                value={formatCurrency(summary?.total_refunded)}
                hint="Processed refunds"
                tone="error"
              />
            </div>
          </div>

          {/* Orders & Catalogue Counts */}
          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-brand-muted">
              Orders, Catalogue &amp; Inventory
            </h3>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-8">
              <StatTile icon={ShoppingCart} label="Total Orders" value={summary?.total_orders ?? 0} />
              <StatTile icon={Clock} label="Pending" value={summary?.pending_orders ?? 0} tone="warning" />
              <StatTile icon={CheckCircle2} label="Completed" value={summary?.completed_orders ?? 0} tone="success" />
              <StatTile icon={XCircle} label="Cancelled" value={summary?.cancelled_orders ?? 0} tone="error" />
              <StatTile icon={Package} label="Total Products" value={summary?.total_products ?? 0} />
              <StatTile icon={Package} label="Active Products" value={summary?.active_products ?? 0} tone="success" />
              <StatTile icon={AlertTriangle} label="Low Stock" value={summary?.low_stock_count ?? 0} tone="warning" />
              <StatTile icon={Users} label="Customers" value={extras.totalCustomers} hint={`${extras.totalCategories} categories`} />
            </div>
          </div>

          {/* Reports & Best Sellers */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-2xl font-semibold text-brand-cocoa">
                    Sales Report
                  </h3>
                  <p className="text-xs text-brand-muted">
                    Daily, weekly, and monthly revenue breakdown
                  </p>
                </div>
                <div className="inline-flex rounded-lg border border-brand-border bg-brand-ivory p-1">
                  {['day', 'week', 'month'].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGranularity(g)}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold capitalize transition-colors ${
                        granularity === g
                          ? 'bg-brand-warm-white text-brand-deep-rose shadow-xs'
                          : 'text-brand-muted hover:text-brand-ink'
                      }`}
                    >
                      {g === 'day' ? 'Daily' : g === 'week' ? 'Weekly' : 'Monthly'}
                    </button>
                  ))}
                </div>
              </div>

              {salesSeries.length === 0 ? (
                <EmptyState
                  icon={BarChart3}
                  title="No Sales Recorded Yet"
                  description="Sales periods will appear here once real customer orders exist in the database."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-brand-border text-[11px] uppercase text-brand-muted">
                        <th className="py-2 pr-3">Period</th>
                        <th className="py-2 pr-3">Orders</th>
                        <th className="py-2 pr-3">Order Value</th>
                        <th className="py-2">Collected</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-border/70">
                      {salesSeries.map((row) => (
                        <tr key={row.period_start}>
                          <td className="py-2.5 pr-3 font-medium text-brand-ink">
                            {formatDate(row.period_start)}
                          </td>
                          <td className="py-2.5 pr-3">{row.order_count}</td>
                          <td className="py-2.5 pr-3">{formatCurrency(row.order_value)}</td>
                          <td className="py-2.5 font-semibold text-[#355A45]">
                            {formatCurrency(row.amount_collected)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>

            <Card>
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="font-display text-2xl font-semibold text-brand-cocoa">
                    Best-Selling Products
                  </h3>
                  <p className="text-xs text-brand-muted">Ranked by units sold from completed/active orders</p>
                </div>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-deep-rose hover:underline"
                >
                  All Products <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {bestSellers.length === 0 ? (
                <EmptyState
                  icon={Package}
                  title="No Product Sales Yet"
                  description="Best-selling items will appear automatically once order items are recorded."
                />
              ) : (
                <div className="divide-y divide-brand-border/70">
                  {bestSellers.map((item, idx) => (
                    <div key={`${item.product_id || item.product_name}-${idx}`} className="flex items-center justify-between py-2.5 text-sm">
                      <div>
                        <p className="font-medium text-brand-ink">{item.product_name}</p>
                        <p className="text-xs text-brand-muted">{item.units_sold} units sold</p>
                      </div>
                      <p className="font-semibold text-brand-cocoa">
                        {formatCurrency(item.gross_item_value)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Recent Orders */}
          <Card>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-display text-2xl font-semibold text-brand-cocoa">Recent Orders</h3>
                <p className="text-xs text-brand-muted">Latest customer orders recorded in Supabase</p>
              </div>
              <Link
                to="/orders"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-deep-rose hover:underline"
              >
                Manage Orders <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {extras.recentOrders.length === 0 ? (
              <EmptyState
                icon={ShoppingCart}
                title="No Orders Yet"
                description="Customer orders will appear here once ordering begins in Phase 3."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-brand-border text-[11px] uppercase text-brand-muted">
                      <th className="py-2 pr-4">Order #</th>
                      <th className="py-2 pr-4">Customer</th>
                      <th className="py-2 pr-4">Order Status</th>
                      <th className="py-2 pr-4">Payment</th>
                      <th className="py-2 pr-4">Total</th>
                      <th className="py-2">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-border/70">
                    {extras.recentOrders.map((ord) => (
                      <tr key={ord.id}>
                        <td className="py-2.5 pr-4 font-semibold text-brand-cocoa">{ord.order_number}</td>
                        <td className="py-2.5 pr-4">{ord.customer_name}</td>
                        <td className="py-2.5 pr-4">
                          <Badge tone="blush">{titleCaseEnum(ord.order_status)}</Badge>
                        </td>
                        <td className="py-2.5 pr-4">
                          <Badge tone={ord.payment_status === 'paid' ? 'success' : 'neutral'}>
                            {titleCaseEnum(ord.payment_status)}
                          </Badge>
                        </td>
                        <td className="py-2.5 pr-4 font-medium">{formatCurrency(ord.grand_total)}</td>
                        <td className="py-2.5 text-xs text-brand-muted">{formatDate(ord.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
