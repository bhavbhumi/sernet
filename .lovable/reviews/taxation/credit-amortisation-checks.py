"""Deterministic teaching model; not a lender quote or a live calculator."""
from decimal import Decimal, getcontext, ROUND_HALF_UP
getcontext().prec = 36
D = Decimal

def loan(years, prepay=D('0'), reduce_emi=False):
    principal, rate = D('5000000'), D('0.085') / 12
    n = years * 12
    emi = principal * rate / (1 - (1 + rate) ** -n)
    balance, rows, payment = principal, [], emi
    for month in range(1, n + 1):
        interest = balance * rate
        paid = min(payment, balance + interest)
        capital = paid - interest
        balance -= capital
        extra = min(prepay, balance) if month == 60 else D('0')
        balance -= extra
        rows.append(dict(month=month, interest=interest, principal=capital, extra=extra, balance=balance, payment=paid))
        if balance < D('0.00000001'):
            break
        if month == 60 and extra and reduce_emi:
            payment = balance * rate / (1 - (1 + rate) ** -(n - month))
    return dict(emi=emi, after_emi=payment, rows=rows, interest=sum(r['interest'] for r in rows), months=len(rows))

def money(x):
    return f"{x.quantize(D('.01'), rounding=ROUND_HALF_UP):,.2f}"

def verify():
    a, b = loan(15), loan(20)
    assert money(a['emi']) == '49,236.98'
    assert money(b['emi']) == '43,391.16'
    assert money(a['rows'][0]['interest']) == '35,416.67'
    assert money(b['rows'][0]['interest']) == '35,416.67'
    assert money(a['rows'][0]['principal']) == '13,820.31'
    assert money(b['rows'][0]['principal']) == '7,974.50'
    assert round(a['rows'][0]['interest']/a['emi']*100,1) == D('71.9')
    assert round(b['rows'][0]['interest']/b['emi']*100,1) == D('81.6')
    assert b['interest'] > a['interest']
    for result in (a,b,loan(20,D('500000')),loan(20,D('500000'),True)):
        rows=result['rows']
        assert abs(sum(r['principal']+r['extra'] for r in rows)-D('5000000')) < D('.000001')
        assert abs(sum(r['payment'] for r in rows)-sum(r['principal']+r['interest'] for r in rows)) < D('.000001')
        assert all(r['balance'] >= -D('.000001') for r in rows)
        assert rows[0]['interest'] > rows[-1]['interest']
        assert sum(r['interest'] for r in rows[:12]) > sum(r['interest'] for r in rows[-12:])
    short, lower = loan(20,D('500000')), loan(20,D('500000'),True)
    assert short['months'] < b['months']
    assert lower['months'] == 240
    assert lower['after_emi'] < b['emi']
    assert short['interest'] < lower['interest'] < b['interest']
    print('33 long-tenure and prepayment calculation checks passed')

if __name__=='__main__':
    verify()
    for years in (15,20):
        x=loan(years)
        print(years, 'EMI',money(x['emi']),'interest',money(x['interest']))
        for y in (1,5,10,15,20):
            if y<=years:
                rows=x['rows'][(y-1)*12:y*12]
                print(y,'interest',money(sum(r['interest'] for r in rows)),'principal',money(sum(r['principal'] for r in rows)), 'balance',money(rows[-1]['balance']))
    for reduce in (False,True):
        x=loan(20,D('500000'),reduce)
        print('prepay reduce_emi',reduce,'months',x['months'],'EMI after',money(x['after_emi']),'interest',money(x['interest']))
