"""Builds public/oring-india-investment/index.html from model.py.

Run:  python3 -I tools/oring-india-investment/build.py   (from web/)
Every figure on the page comes from the model, for three scenarios
(24 / 30 / 36 sessions a day). The page shows Base by default.
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import model as M  # noqa: E402

L, CR = M.L, M.CR
OUT = os.path.join(HERE, '..', '..', 'public', 'oring-india-investment', 'index.html')
MONTH0 = (2027, 4)  # month 1 = April 2027
MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()


def month_name(t):
    y, m = MONTH0
    m += t - 1
    y += (m - 1) // 12
    m = (m - 1) % 12 + 1
    return f"{MON[m - 1]} {y}"


def inr(v, d=None):
    """Indian short form: ₹4 Cr, ₹32.9 L, ₹65,000."""
    neg = v < 0
    v = abs(v)
    if v >= CR:
        x = v / CR
        s = f"{x:.{2 if d is None else d}f}"
        s = (s.rstrip('0').rstrip('.') if '.' in s else s) + ' Cr'
    elif v >= L:
        x = v / L
        s = f"{x:.{1 if d is None else d}f}"
        s = (s.rstrip('0').rstrip('.') if '.' in s else s) + ' L'
    elif v == 0:
        return '–'
    else:
        s = f"{round(v):,}"
    return ('−₹' if neg else '₹') + s


def pct(x, d=0):
    return f"{x * 100:.{d}f}%"


# ---------------------------------------------------------------- scenarios
SCEN = {'low': 26, 'base': 30, 'high': 34}
LABEL = {'low': 'Conservative', 'base': 'Base', 'high': 'Upside'}
Y6 = [62, 63, 64, 65, 66, 67, 67, 68, 69, 70, 70, 71, 72, 72, 72]


def run(sessions):
    a = dict(M.A)
    a['sessions'] = sessions
    a['academy_cost'] = a['academy_cost'] + [96 * L]
    a['hq_month'] = a['hq_month'] + [17.5 * L]
    m = M.company(a, foco_open=M.FOCO_OPEN + Y6, months=72)
    Y = lambda k, n=3: [sum(r[k] for r in m[i * 12:(i + 1) * 12]) for i in range(n)]
    v = {}
    # ---- single store (franchisee view)
    s = M.single_store(120, a)
    outlay = a['capex'] + a['franchise_fee']
    cum = 0
    payback = None
    for i, r in enumerate(s):
        cum += r['owner']
        if payback is None and cum >= outlay:
            payback = i + 1
    cum = 0
    for y in range(3):
        seg = s[y * 12:(y + 1) * 12]
        g = lambda k: sum(r[k] for r in seg)
        rev, e = g('rev'), g('ebitda')
        cum += g('owner')
        v[f's{y}_rev'] = inr(rev)
        v[f's{y}_cost'] = inr(rev - e)
        v[f's{y}_ebitda'] = inr(e)
        v[f's{y}_margin'] = pct(e / rev)
        v[f's{y}_thai'] = inr(g('thai'))
        v[f's{y}_mgmt'] = inr(g('mgmt'))
        v[f's{y}_dist'] = inr(g('dist'))
        v[f's{y}_owner'] = inr(g('owner'))
        v[f's{y}_ring'] = inr(g('ring'))
        v[f's{y}_yield'] = pct(g('owner') / outlay, 1)
        v[f's{y}_cum'] = pct(cum / outlay)
    v['s_tot_owner'] = inr(cum)
    seg = s[:36]
    for k in ('rev', 'ebitda', 'thai', 'mgmt', 'dist', 'ring'):
        v[f's_t_{k}'] = inr(sum(r[k] for r in seg))
    v['s_t_cost'] = inr(sum(r['rev'] - r['ebitda'] for r in seg))
    v['payback'] = f"{payback} months" if payback else 'over 10 years'
    v['payback_yrs'] = f"about {payback / 12:.1f} years" if payback else 'over 10 years'
    mature = s[24:36]
    v['mature_yield'] = pct(sum(r['owner'] for r in mature) / outlay)
    rev_m, e_m = M.store_month(13, a)
    v['m_rev'] = inr(rev_m * 12)
    v['m_ebitda'] = inr(e_m * 12)
    v['m_margin'] = pct(e_m / rev_m)
    v['m_cap_payback'] = f"{a['capex'] / (e_m - rev_m * a['thai_royalty']):.0f} months"

    # ---- company
    k3 = {k: Y(k) for k in ['coco_rev', 'coco_ebitda', 'coco_thai', 'fees', 'commission', 'mgmt', 'share',
                            'acad_in', 'acad_cost', 'thai_cert', 'hq', 'revenue', 'ebitda', 'foco_rev',
                            'foco_thai', 'owner', 'capex', 'tax']}
    for y in range(3):
        for k in k3:
            v[f'c{y}_{k}'] = inr(k3[k][y])
        v[f'c{y}_coco_opex'] = inr(k3['coco_rev'][y] - k3['coco_ebitda'][y])
        v[f'c{y}_acad_all'] = inr(k3['acad_cost'][y] + k3['thai_cert'][y])
        v[f'c{y}_margin'] = pct(k3['ebitda'][y] / k3['revenue'][y]) if k3['ebitda'][y] > 0 else '–'
        v[f'c{y}_cash'] = inr(m[y * 12 + 11]['cash'])
        v[f'c{y}_stores'] = str(m[y * 12 + 11]['stores'])
        v[f'c{y}_system'] = inr(k3['coco_rev'][y] + k3['foco_rev'][y])
    for k in k3:
        v[f'ct_{k}'] = inr(sum(k3[k]))
    v['ct_coco_opex'] = inr(sum(k3['coco_rev']) - sum(k3['coco_ebitda']))
    v['ct_acad_all'] = inr(sum(k3['acad_cost']) + sum(k3['thai_cert']))
    v['ct_margin'] = pct(sum(k3['ebitda']) / sum(k3['revenue']))
    v['ct_system'] = inr(sum(k3['coco_rev']) + sum(k3['foco_rev']))
    first36 = m[:36]
    low = min(first36, key=lambda r: r['cash'])
    v['min_cash'] = inr(low['cash'])
    v['min_cash_month'] = month_name(low['t'])
    be = next((r['t'] for r in first36 if all(x['ebitda'] > 0 for x in first36[r['t'] - 1:])), None)
    v['breakeven'] = month_name(be) if be else 'after Year 3'
    v['breakeven_n'] = f"month {be}" if be else '–'
    v['y3_ebitda'] = inr(k3['ebitda'][2])
    # everyone
    v['e_thai'] = inr(sum(k3['foco_thai']) + sum(k3['coco_thai']) + sum(k3['thai_cert']))
    v['e_owner'] = inr(sum(k3['owner']))
    v['e_ring'] = inr(sum(k3['ebitda']))
    # ---- valuation (exit at end of Year 5, March 2032)
    # recurring only: one-off franchise fees (net of sales commission) are left out
    y6 = sum(r['ebitda'] - r['fees'] + r['commission'] for r in m[60:72])
    y5 = sum(r['ebitda'] for r in m[48:60])
    cash5 = m[59]['cash']
    stake = a['seed'] / (a['seed'] + a['pre_money'])
    v['y5_ebitda'] = inr(y5)
    v['y6_ebitda'] = inr(y6)
    v['cash5'] = inr(cash5)
    for mult in (8, 10, 12):
        eq = y6 * mult + cash5
        v[f'eq{mult}'] = inr(eq, 0 if eq >= 10 * CR else 1)
        v[f'inv{mult}'] = inr(eq * stake, 1)
        v[f'x{mult}'] = f"{eq * stake / a['seed']:.1f}×"
        v[f'irr{mult}'] = pct((eq * stake / a['seed']) ** (1 / 5) - 1)
    v['stores5'] = str(m[59]['stores'])
    raw = dict(cash=[r['cash'] for r in first36], ebitda=[k3['ebitda'][i] for i in range(3)])
    return v, raw


DATA, RAW = {}, {}
for key, sess in SCEN.items():
    DATA[key], RAW[key] = run(sess)
B = DATA['base']

# franchise sales 1.5x slower than plan (base footfall), first 36 months only
_slow = [round(9 + (o - 9) * 1.5) for o in M.Y1_3]
_slow = [o for o in _slow if o <= 36]
_ms = M.company(dict(M.A), foco_open=_slow, months=36)
SLOW = dict(
    stores=str(_ms[35]['stores']),
    y3=inr(sum(r['ebitda'] for r in _ms[24:36])),
    mincash=inr(min(r['cash'] for r in _ms)),
)
A = M.A
stake = A['seed'] / (A['seed'] + A['pre_money'])
post = A['seed'] + A['pre_money']
target_irr = 0.30
needed = post * (1 + target_irr) ** 5


# ---------------------------------------------------------------- cash chart (SVG paths per scenario)
W, H, PADL, PADB, PADT = 900, 240, 64, 34, 14
allc = [c for k in RAW for c in RAW[k]['cash']] + [0]
hi = max(allc) * 1.08
lo = min(min(allc), 0) - 0.4 * CR
def X(i): return PADL + (W - PADL - 10) * i / 35
def Yc(c): return PADT + (H - PADT - PADB) * (hi - c) / (hi - lo)
PATHS = {k: 'M' + ' L'.join(f"{X(i):.1f},{Yc(c):.1f}" for i, c in enumerate(RAW[k]['cash'])) for k in RAW}
ticks = []
step = 2 * CR
c = 0
while c <= hi:
    ticks.append(c)
    c += step
grid = ''.join(
    f'<line x1="{PADL}" x2="{W - 10}" y1="{Yc(t):.1f}" y2="{Yc(t):.1f}" class="{"zero" if t == 0 else "g"}"/>'
    f'<text x="{PADL - 10}" y="{Yc(t) + 4:.1f}" class="ax" text-anchor="end">{"₹0" if t == 0 else inr(t)}</text>'
    for t in ticks)
xl = ''.join(f'<text x="{X(i):.1f}" y="{H - 10}" class="ax" text-anchor="{an}">{month_name(i + 1)}</text>'
             for i, an in ((0, 'start'), (11, 'middle'), (23, 'middle'), (35, 'end')))
CHART = (f'<svg class="cash" viewBox="0 0 {W} {H}" role="img" aria-label="Projected cash balance, month by month, '
         f'April 2027 to March 2030">{grid}{xl}'
         f'<path id="cashPath" d="{PATHS["base"]}" class="ln"/></svg>')


def T(key):
    """A scenario-dependent figure: base value rendered, swapped by JS."""
    return f'<span data-k="{key}">{B[key]}</span>'


def rows3(label, key, cls='', note=''):
    n = f'<small>{note}</small>' if note else ''
    tot = f'<td>{T("ct_" + key)}</td>' if ('ct_' + key) in B else '<td></td>'
    return (f'<tr class="{cls}"><th scope="row">{label}{n}</th>' +
            ''.join(f'<td>{T(f"c{y}_{key}")}</td>' for y in range(3)) + tot + '</tr>')


def srow(label, key, cls='', note='', total=None):
    n = f'<small>{note}</small>' if note else ''
    t = f'<td>{T(total)}</td>' if total else '<td></td>'
    return (f'<tr class="{cls}"><th scope="row">{label}{n}</th>' +
            ''.join(f'<td>{T(f"s{y}_{key}")}</td>' for y in range(3)) + t + '</tr>')


FY = ['FY 2027–28', 'FY 2028–29', 'FY 2029–30']

# ---------------------------------------------------------------- page
HTML = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()

company_table = f'''
<table class="fin">
<thead><tr><th></th><th>Year 1<small>{FY[0]}</small></th><th>Year 2<small>{FY[1]}</small></th><th>Year 3<small>{FY[2]}</small></th><th>36 months</th></tr></thead>
<tbody>
<tr class="sub"><th scope="row">Stores open at year end</th><td>{T("c0_stores")}</td><td>{T("c1_stores")}</td><td>{T("c2_stores")}</td><td></td></tr>
<tr class="sub"><th scope="row">Network sales, all stores<small>Flagships plus franchise stores</small></th><td>{T("c0_system")}</td><td>{T("c1_system")}</td><td>{T("c2_system")}</td><td>{T("ct_system")}</td></tr>
<tr class="hd"><th colspan="5"><span>Revenue of O Ring Wellness India</span></th></tr>
{rows3("Flagship store sales", "coco_rev", note="3 company-owned stores")}
{rows3("Franchise fees", "fees", note="₹10 L per new franchise store")}
{rows3("Management fee", "mgmt", note="5% of franchise store sales")}
{rows3("Profit share", "share", note="30% of franchise store profit, from day 1")}
{rows3("Academy and staffing income", "acad_in", note="Placement fees and hotel staffing margin")}
{rows3("Total revenue", "revenue", "tot")}
<tr class="hd"><th colspan="5"><span>Costs</span></th></tr>
{rows3("Flagship store operating costs", "coco_opex", note="Rent, therapists, utilities, consumables")}
{rows3("Royalty to O Ring Thailand on flagships", "coco_thai", note="5% of flagship sales")}
{rows3("Franchise sales commission", "commission", note="₹1 L per store sold")}
{rows3("Academy running costs", "acad_all", note="Includes ₹3,000 a graduate to O Ring Thailand")}
{rows3("Head office team and overheads", "hq", note="Leadership, finance, area managers, brand, legal, audit")}
{rows3("EBITDA", "ebitda", "tot")}
<tr class="sub"><th scope="row">EBITDA margin</th><td>{T("c0_margin")}</td><td>{T("c1_margin")}</td><td>{T("c2_margin")}</td><td>{T("ct_margin")}</td></tr>
{rows3("Income tax paid", "tax", note="25.17%, after depreciation and carried-forward losses")}
<tr class="sub"><th scope="row">Cash in the bank at year end<small>After the ₹4 Cr raise, all capex and income tax</small></th><td>{T("c0_cash")}</td><td>{T("c1_cash")}</td><td>{T("c2_cash")}</td><td></td></tr>
</tbody></table>'''

store_table = f'''
<table class="fin">
<thead><tr><th></th><th>Store year 1<small>Opening year</small></th><th>Store year 2</th><th>Store year 3</th><th>36 months</th></tr></thead>
<tbody>
{srow("Store sales", "rev", note="Net of GST, massage only", total="s_t_rev")}
{srow("Store operating costs", "cost", total="s_t_cost")}
{srow("Store EBITDA", "ebitda", "tot", total="s_t_ebitda")}
<tr class="sub"><th scope="row">Store EBITDA margin</th><td>{T("s0_margin")}</td><td>{T("s1_margin")}</td><td>{T("s2_margin")}</td><td></td></tr>
{srow("Royalty to O Ring Thailand", "thai", note="5% of sales", total="s_t_thai")}
{srow("Management fee to O Ring India", "mgmt", note="5% of sales: runs the store for you", total="s_t_mgmt")}
{srow("Distributable profit", "dist", "tot", total="s_t_dist")}
{srow("Profit share to O Ring India", "ring", note="30% of distributable profit", total="s_t_ring")}
{srow("Paid to you, the franchise partner", "owner", "hl", note="70% of distributable profit, from day 1", total="s_tot_owner")}
{srow("Cash yield on ₹75 L", "yield")}
{srow("Share of your ₹75 L recovered", "cum", "sub")}
</tbody></table>'''

scen_btns = ''.join(
    f'<button type="button" data-s="{k}" aria-pressed="{"true" if k == "base" else "false"}">'
    f'{LABEL[k]}<small>{SCEN[k]} sessions a day</small></button>' for k in SCEN)
SCEN_BAR = f'<div class="scen no-print" role="group" aria-label="Scenario">{scen_btns}</div>'

val_rows = ''.join(
    f'<tr{" class=hl" if mult == 10 else ""}><th scope="row">{mult}× EBITDA</th><td>{T(f"eq{mult}")}</td>'
    f'<td>{T(f"inv{mult}")}</td><td>{T(f"x{mult}")}</td><td>{T(f"irr{mult}")}</td></tr>' for mult in (8, 10, 12))

repl = {
    'COMPANY_TABLE': company_table,
    'STORE_TABLE': store_table,
    'SCEN_BAR': SCEN_BAR,
    'CHART': CHART,
    'VAL_ROWS': val_rows,
    'DATA_JSON': json.dumps(DATA, ensure_ascii=False),
    'PATHS_JSON': json.dumps(PATHS),
    'SEED': inr(A['seed']),
    'PRE': inr(A['pre_money']),
    'POST': inr(post),
    'STAKE': pct(stake, 1),
    'PROMO': pct(1 - stake, 1),
    'NEEDED': inr(needed, 0),
    'FOCO_CAPITAL': inr(27 * A['capex']),
    'GRADS': str(round(sum(r['thai_cert'] for r in M.company(dict(M.A), months=36)) / A['cert_royalty'])),
    'FOCO_N': '27',
    'SLOW_STORES': SLOW['stores'],
    'SLOW_Y3': SLOW['y3'],
    'SLOW_MINCASH': SLOW['mincash'],
    'LOW_PAYBACK': DATA['low']['payback'],
    'LOW_YIELD': DATA['low']['mature_yield'],
    'LOW_Y2': DATA['low']['c1_ebitda'],
}
for k, v in B.items():
    repl['B.' + k] = T(k)
for k, v in repl.items():
    HTML = HTML.replace('{{' + k + '}}', v)
left = [p.split('}}')[0] for p in HTML.split('{{')[1:]]
if left:
    sys.exit(f"unfilled placeholders: {left}")
os.makedirs(os.path.dirname(OUT), exist_ok=True)
# keep "O" and "Ring" on one line, everywhere except inside scripts and styles
HTML = ''.join(part if part.startswith(('<script', '<style')) else part.replace('O Ring', 'O\u00a0Ring')
               for part in re.split(r'(<script[\s\S]*?</script>|<style[\s\S]*?</style>)', HTML))
open(OUT, 'w', encoding='utf-8').write(HTML)
print('wrote', os.path.normpath(OUT))
for k in SCEN:
    d = DATA[k]
    print(k, 'Y1-3 EBITDA', d['c0_ebitda'], d['c1_ebitda'], d['c2_ebitda'], '| min cash', d['min_cash'], d['min_cash_month'],
          '| payback', d['payback'], '| 10x', d['eq10'], d['x10'], d['irr10'], '| breakeven', d['breakeven'])
