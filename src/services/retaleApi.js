import {
  RETALE_BUSINESS_ID,
  RETALE_DEFAULT_CONTACT_NO,
  RETALE_DEFAULT_CUSTOMER_NAME,
  RETALE_LOCATION_ID,
  RETALE_PASSWORD,
  RETALE_USERNAME,
  retaleUrl,
} from '../config/retale';

async function parseJson(res) {
  return res.json().catch(() => ({}));
}

function buildHeaders() {
  return {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
}

function buildAuthHeaders(token) {
  return {
    ...buildHeaders(),
    Authorization: `Bearer ${token}`,
  };
}

function safeMessage(payload, fallback) {
  return payload?.message || payload?.error || fallback;
}

const transactionDetailInflight = new Map();

export async function getVendorToken({
  username = RETALE_USERNAME,
  password = RETALE_PASSWORD,
  contactNo,
} = {}) {
  const res = await fetch(retaleUrl('/api/auth-service/token'), {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify({
      username,
      password,
      ...(contactNo ? { contact_no: contactNo } : {}),
    }),
  });

  const data = await parseJson(res);
  if (!res.ok) {
    throw new Error(safeMessage(data, `Token request failed (${res.status})`));
  }

  const accessToken =
    data?.access_token ??
    data?.token ??
    data?.data?.access_token ??
    data?.data?.token ??
    data?.result?.access_token;

  if (!accessToken) {
    throw new Error('Token response is missing access token');
  }

  return { accessToken: String(accessToken), raw: data };
}

export async function fetchMenuCatalog({
  token,
  businessId = RETALE_BUSINESS_ID,
  locationId = RETALE_LOCATION_ID,
}) {
  const res = await fetch(retaleUrl('/api/product-service/menu'), {
    method: 'POST',
    headers: buildAuthHeaders(token),
    body: JSON.stringify({
      business_id: businessId,
      location_id: locationId,
    }),
  });

  const data = await parseJson(res);
  if (!res.ok) {
    throw new Error(safeMessage(data, `Menu request failed (${res.status})`));
  }

  return data;
}

export async function placeDraftOrder({
  token,
  businessId = RETALE_BUSINESS_ID,
  locationId = RETALE_LOCATION_ID,
  contactNo = RETALE_DEFAULT_CONTACT_NO,
  customerName = RETALE_DEFAULT_CUSTOMER_NAME,
  items = [],
}) {
  const res = await fetch(retaleUrl('/api/product-service/orders/draft'), {
    method: 'POST',
    headers: buildAuthHeaders(token),
    body: JSON.stringify({
      business_id: businessId,
      location_id: locationId,
      contact_no: contactNo,
      customer_name: customerName,
      items,
    }),
  });

  const data = await parseJson(res);
  if (!res.ok) {
    throw new Error(safeMessage(data, `Place order failed (${res.status})`));
  }

  return data;
}

export async function fetchTransactionDetail({
  token,
  businessId = RETALE_BUSINESS_ID,
  transactionId,
  contactNo,
}) {
  const body = {
    business_id: businessId,
    ...(transactionId != null ? { transaction_id: transactionId } : {}),
    ...(contactNo ? { contact_no: contactNo } : {}),
  };

  const requestKey = JSON.stringify({
    token: String(token || ''),
    body,
  });
  if (transactionDetailInflight.has(requestKey)) {
    return transactionDetailInflight.get(requestKey);
  }

  const requestPromise = (async () => {
    const res = await fetch(retaleUrl('/api/product-service/transactions/detail'), {
      method: 'POST',
      headers: buildAuthHeaders(token),
      body: JSON.stringify(body),
    });

    const data = await parseJson(res);
    if (!res.ok) {
      throw new Error(safeMessage(data, `Transaction detail failed (${res.status})`));
    }
    return data;
  })();

  transactionDetailInflight.set(requestKey, requestPromise);
  try {
    return await requestPromise;
  } finally {
    transactionDetailInflight.delete(requestKey);
  }
}
