"""O Ring Wellness India: 36-month financial model.

Month 1 = April 2027 (FY 2027-28). All amounts in rupees, excluding GST.
Store figures match the partnership proposal shown to O Ring Thailand:
₹65L setup, ₹1,000 average ticket x 30 sessions a day, 28-30% EBITDA margin.
"""
L = 100_000  # one lakh
CR = 10_000_000

A = dict(
    # store
    capex=65 * L, ticket=1000, sessions=30, days=30,
    fixed=5.4 * L,          # rent 1.8L, staff 3.0L, utilities 0.4L, other 0.2L a month
    variable=0.11,          # incentives 5%, consumables 4%, local marketing 2%
    ramp=[.5, .6, .7, .8, .9, 1.0],
    inflation=0.05,         # price and cost growth per year of store age
    thai_royalty=0.05, thai_royalty_31=0.03, mgmt_fee=0.05, ring_share=0.30, hurdle=False,  # O Ring's share of distributable profit; hurdle=True delays it until the owner is repaid
    franchise_fee=10 * L, sales_commission=1 * L, fee_lead=2,   # fee paid 2 months before opening
    therapists=12, place_fee=25_000, therapist_attrition=0.25,
    # academy (proposal figures)
    academy_setup=28 * L, academy_cost=[78.7 * L, 80.44 * L, 84.0 * L, 88.0 * L, 92.0 * L],
    trackB_per_batch=5, trackB_fee=30_000, staff_margin=6_500, trackB_stay=18,
    batch_months=[3, 5, 7, 9, 11],   # Y1 graduations, then every 2 months
    cert_royalty=3_000, batch=25,
    # HQ
    hq_month=[7.0 * L, 9.0 * L, 11.5 * L, 13.5 * L, 15.5 * L], setup_legal=12 * L, prelaunch=15 * L,
    tax_rate=0.2517, dep_rate=0.15,  # Indian company tax (s.115BAA) and written-down-value depreciation on fit-outs
    seed=4 * CR, pre_money=10 * CR,
)
COCO_OPEN = [3, 4, 5]
Y1_3 = [9, 11, 12, 14, 15, 16, 17, 19, 20, 21, 22, 24,
        25, 26, 27, 27, 28, 29, 30, 30, 31, 32, 33, 33, 34, 35, 36]
# Years 4-5 (valuation only): 15 new franchise stores a year
Y4_5 = [38, 39, 40, 41, 42, 43, 43, 44, 45, 46, 46, 47, 48, 48, 48,
        50, 51, 52, 53, 54, 55, 55, 56, 57, 58, 58, 59, 60, 60, 60]
FOCO_OPEN = Y1_3 + Y4_5
MONTHS = 60


def store_month(age, a=A):
    """age = 1 in the opening month. Returns (revenue, ebitda)."""
    if age < 1:
        return 0.0, 0.0
    idx = (1 + a['inflation']) ** ((age - 1) // 12)
    util = a['ramp'][age - 1] if age <= len(a['ramp']) else 1.0
    rev = a['ticket'] * a['sessions'] * a['days'] * util * idx
    cost = a['fixed'] * idx + a['variable'] * rev
    return rev, rev - cost


def foco_month(age, st, a=A, thai_rate=None):
    """One FOCO store-month. st = {'carry': loss carried forward, 'paid': paid to owner so far}.
    Distributable profit is split owner / O Ring India by ring_share from day 1
    (with hurdle=True the owner keeps 100% until repaid their full outlay)."""
    rev, e = store_month(age, a)
    thai = rev * (a['thai_royalty'] if thai_rate is None else thai_rate)
    mgmt = rev * a['mgmt_fee']
    dist = e - thai - mgmt
    pool = dist + st['carry']
    ring = owner = 0.0
    if pool > 0:
        st['carry'] = 0.0
        outlay = a['capex'] + a['franchise_fee']
        before = max(0.0, min(pool, outlay - st['paid'])) if a.get('hurdle') else 0.0
        after = pool - before
        ring = after * a['ring_share']
        owner = before + after - ring
        st['paid'] += owner
    else:
        st['carry'] = pool
    return dict(rev=rev, ebitda=e, thai=thai, mgmt=mgmt, ring=ring, owner=owner, dist=dist)


def single_store(months=36, a=A):
    """Franchisee view of one store from its opening month."""
    rows, st = [], dict(carry=0.0, paid=0.0)
    for age in range(1, months + 1):
        rows.append(foco_month(age, st, a))
    return rows


def company(a=A, coco_open=COCO_OPEN, foco_open=FOCO_OPEN, months=MONTHS):
    m = []
    cash = a['seed'] - a['prelaunch']
    states = [dict(carry=0.0, paid=0.0) for _ in foco_open]
    n_coco = len(coco_open)
    trackB_hist = []  # month placed
    block = 0.0        # depreciable asset block (written-down value)
    loss_cf = a['prelaunch']  # tax losses carried forward; pre-launch spend is deductible
    fy_ebitda = fy_capex = 0.0
    for t in range(1, months + 1):
        y = (t - 1) // 12
        row = dict(t=t, coco_rev=0, coco_ebitda=0, coco_thai=0, fees=0, commission=0, mgmt=0,
                   share=0, foco_rev=0, foco_thai=0, owner=0, acad_in=0, acad_cost=0, hq=0, capex=0,
                   stores=0, thai_cert=0, tax=0)
        for o in coco_open:
            rev, e = store_month(t - o + 1, a)
            row['coco_rev'] += rev; row['coco_ebitda'] += e; row['coco_thai'] += rev * a['thai_royalty']
            if t == o - 1 or (o == 1 and t == 1):
                row['capex'] += a['capex']
            row['stores'] += t >= o
        for i, o in enumerate(foco_open):
            if t == o - a['fee_lead']:
                row['fees'] += a['franchise_fee']; row['commission'] += a['sales_commission']
            if t == o:
                row['acad_in'] += a['therapists'] * a['place_fee']
            if t > o:
                row['acad_in'] += a['therapists'] * a['therapist_attrition'] / 12 * a['place_fee']
            branch = n_coco + i + 1   # COCO stores are branches 1-3
            f = foco_month(t - o + 1, states[i], a, a['thai_royalty'] if branch <= 30 else a['thai_royalty_31'])
            row['mgmt'] += f['mgmt']; row['share'] += f['ring']; row['foco_rev'] += f['rev']
            row['foco_thai'] += f['thai']; row['owner'] += f['owner']
            row['stores'] += t >= o
        # academy
        if t == 1:
            row['capex'] += a['academy_setup']
        row['acad_cost'] = a['academy_cost'][y] / 12
        grads = (t in a['batch_months']) or (t > 12 and t % 2 == 1)
        if grads:
            row['acad_in'] += a['trackB_per_batch'] * a['trackB_fee']
            trackB_hist += [t] * a['trackB_per_batch']
            row['thai_cert'] = a['batch'] * a['cert_royalty']
        on_payroll = sum(1 for p in trackB_hist if p < t <= p + a['trackB_stay'])
        row['acad_in'] += on_payroll * a['staff_margin']
        row['hq'] = a['hq_month'][y] + (a['setup_legal'] if t == 1 else 0)
        row['revenue'] = row['coco_rev'] + row['fees'] + row['mgmt'] + row['share'] + row['acad_in']
        row['coco_contrib'] = row['coco_ebitda'] - row['coco_thai']
        row['acad_net'] = row['acad_in'] - row['acad_cost'] - row['thai_cert']
        row['ebitda'] = (row['coco_contrib'] + row['fees'] - row['commission'] + row['mgmt']
                         + row['share'] + row['acad_net'] - row['hq'])
        # income tax, settled each March on the financial year's profit
        fy_ebitda += row['ebitda']; fy_capex += row['capex']
        if t % 12 == 0:
            block += fy_capex
            dep = block * a['dep_rate']; block -= dep
            taxable = fy_ebitda - dep - loss_cf
            loss_cf = max(0.0, -taxable)
            row['tax'] = max(0.0, taxable) * a['tax_rate']
            fy_ebitda = fy_capex = 0.0
        cash += row['ebitda'] - row['capex'] - row['tax']
        row['cash'] = cash
        m.append(row)
    return m


def yearly(m, key, years=5):
    return [sum(r[key] for r in m[i * 12:(i + 1) * 12]) for i in range(years)]


if __name__ == '__main__':
    m = company()
    f = lambda v: f"{v / L:9.1f}L"
    for k in ['coco_rev', 'coco_contrib', 'fees', 'commission', 'mgmt', 'share', 'acad_in', 'acad_cost', 'acad_net',
              'hq', 'revenue', 'ebitda', 'foco_rev', 'foco_thai', 'coco_thai', 'owner', 'thai_cert', 'capex']:
        print(f"{k:14s}", *map(f, yearly(m, k)))
    print('min cash', f(min(r['cash'] for r in m)), 'month', min(m, key=lambda r: r['cash'])['t'], 'end', f(m[-1]['cash']))
    print('stores end yr', [m[i*12-1]['stores'] for i in range(1,6)])
    rr = m[-1]
    print('M36 run-rate EBITDA ex fees x12', f((rr['ebitda'] - rr['fees'] + rr['commission']) * 12))
    s = single_store()
    for y in range(3):
        seg = s[y * 12:(y + 1) * 12]
        print('store yr', y + 1, *[f(sum(r[k] for r in seg)) for k in ['rev', 'ebitda', 'thai', 'mgmt', 'dist', 'ring', 'owner']])
    cum = 0
    for i, r in enumerate(single_store(120)):
        cum += r['owner']
        if cum >= A['capex'] + A['franchise_fee']:
            print('franchisee payback month', i + 1); break
