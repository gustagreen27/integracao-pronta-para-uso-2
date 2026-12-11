// Shared types for Veriftools Backend API
// Eliminates 'as any' casts across route handlers

export interface PaginationQuery {
 page?: string;
 limit?: string;
}

export interface PaginatedResponse<T> {
 data: T[];
 total: number;
 page: number;
 limit: number;
}

// Auth types
export interface RegisterBody {
 email: string;
 password: string;
 full_name?: string;
}

export interface LoginBody {
 email: string;
 password: string;
}

export interface ChangePasswordBody {
 current_password: string;
 new_password: string;
}

export interface ForgotPasswordBody {
 email: string;
}

export interface ResetPasswordBody {
 token: string;
 new_password: string;
}

export interface UpdateProfileBody {
 full_name?: string;
 avatar_url?: string;
}

// Generator types
export interface CreateGeneratorBody {
 slug: string;
 name: string;
 description?: string;
 price?: number;
 category?: string;
 country?: string;
 template_config?: Record<string, unknown>;
 is_active?: boolean;
 sort_order?: number;
}

export interface UpdateGeneratorBody {
 [key: string]: unknown;
 name?: string;
 description?: string;
 price?: number;
 category?: string;
 country?: string;
 template_config?: Record<string, unknown>;
 is_active?: boolean;
 sort_order?: number;
}

// Order types
export interface CreateOrderBody {
 generator_slug: string;
 amount?: number;
 form_data?: Record<string, unknown>;
}

export interface UpdateOrderBody {
 status?: string;
 result_url?: string;
}

export interface OrdersQuery extends PaginationQuery {
 all?: string;
}

// Cart types
export interface CreateCartItemBody {
 item_slug: string;
 item_img?: string;
 price?: number;
}

// Deposit types
export interface CreateDepositBody {
 amount: number;
 currency?: string;
}

export interface AdjustBalanceBody {
 user_id: string;
 amount: number;
 reason: string;
}

export interface DepositsQuery extends PaginationQuery {
 all?: string;
}

// Admin types
export interface AdminUsersQuery extends PaginationQuery {
 search?: string;
}

export interface BlockUserBody {
 is_blocked: boolean;
}

export interface SetAdminBody {
 is_admin: boolean;
}

// Blog types
export interface BlogPostsQuery extends PaginationQuery {
 category?: string;
}

export interface CreateBlogPostBody {
 slug: string;
 title: string;
 excerpt?: string;
 content?: string;
 cover_image?: string;
 category_id?: string;
 published?: boolean;
 featured?: boolean;
 meta_title?: string;
 meta_description?: string;
 read_time?: number;
 tags?: string[];
}

export interface UpdateBlogPostBody {
 [key: string]: unknown;
 title?: string;
 excerpt?: string;
 content?: string;
 cover_image?: string;
 category_id?: string;
 published?: boolean;
 featured?: boolean;
 meta_title?: string;
 meta_description?: string;
 read_time?: number;
 tags?: string[];
}

// News types
export interface CreateNewsBody {
 slug: string;
 title: string;
 description?: string;
 content?: string;
 image_url?: string;
 sort_order?: number;
 published?: boolean;
}

export interface UpdateNewsBody {
 [key: string]: unknown;
 title?: string;
 description?: string;
 content?: string;
 image_url?: string;
 sort_order?: number;
 published?: boolean;
}

// FAQ types
export interface CreateFaqBody {
 label: string;
 answer?: string;
 href?: string;
 sort_order?: number;
 is_active?: boolean;
}

export interface UpdateFaqBody {
 [key: string]: unknown;
 label?: string;
 answer?: string;
 href?: string;
 sort_order?: number;
 is_active?: boolean;
}

// Settings types
export interface UpdateSettingBody {
 value: string;
}

// Menu types
export interface CreateMenuItemBody {
 parent_id?: string;
 name: string;
 icon?: string;
 href?: string;
 sort_order?: number;
 is_leaf?: boolean;
 slug?: string;
 is_active?: boolean;
}

export interface UpdateMenuItemBody {
 [key: string]: unknown;
 parent_id?: string;
 name?: string;
 icon?: string;
 href?: string;
 sort_order?: number;
 is_leaf?: boolean;
 slug?: string;
 is_active?: boolean;
}

// NOWPayments webhook payload (typed based on API docs and commit 9eb5833)
export interface NowPaymentsWebhookPayload {
 payment_id?: number | string;
 invoice_id?: number | string;
 payment_status: string;
 price_amount?: number | string;
 price_currency?: string;
 actually_paid?: number | string;
 pay_currency?: string;
 order_id?: string;
 created_at?: string;
 updated_at?: string;
}

// NOWPayments API response for invoice/payment fetch
export interface NowPaymentsPaymentResponse {
 payment_id: number;
 invoice_id?: number;
 payment_status: string;
 price_amount: number;
 price_currency: string;
 actually_paid: number;
 pay_currency: string;
 pay_address?: string;
 pay_amount?: number;
 order_id?: string;
 created_at: string;
 updated_at: string;
}

// NOWPayments API response for /v1/payment
export interface NowPaymentsInvoiceResponse {
 id?: number;
 invoice_id?: number;
 payment_id: number;
 payment_status: string;
 pay_address: string;
 pay_amount: number;
 pay_currency: string;
 price_amount: number;
 price_currency: string;
 order_id?: string;
 order_description?: string;
 created_at: string;
 updated_at: string;
}

// Profile from database
export interface UserProfile {
 id: string;
 email: string;
 full_name: string | null;
 avatar_url: string | null;
 is_admin: boolean;
 balance: string | number;
 referral_code: string | null;
 referred_by: string | null;
 is_blocked: boolean;
 created_at: string;
 updated_at?: string;
}

// Helper to parse pagination query params safely
export function parsePagination(query: PaginationQuery): { page: number; limit: number; offset: number } {
 const page = Math.max(1, parseInt(query.page || '1', 10) || 1);
 const limit = Math.min(100, Math.max(1, parseInt(query.limit || '50', 10) || 50));
 const offset = (page - 1) * limit;
 return { page, limit, offset };
}