from decimal import Decimal, ROUND_HALF_UP
D = Decimal
checks = 0
def check(actual, expected):
 global checks
 assert actual == expected, (actual, expected)
 checks += 1
p,r,n=D('500000'),D('0.01'),36
emi=(p*r*(1+r)**n/((1+r)**n-1)).quantize(D('0.01'),rounding=ROUND_HALF_UP)
check(emi,D('16607.15'))
check(p*r,D('5000'))
check(emi-p*r,D('11607.15'))
check(p-(emi-p*r),D('488392.85'))
check(D('600000')*D('.6'),D('360000'))
check(D('600000')*D('.4'),D('240000'))
check(D('6000')*D('.6'),D('3600'))
check(D('6000')*D('.4'),D('2400'))
check(D('120000')/5,D('24000'))
check(D('180000')+D('24000'),D('204000'))
check(min(D('204000'),D('200000')),D('200000'))
check(D('300000')*D('.7'),D('210000'))
check(D('300000')*D('.3'),D('90000'))
check(D('120000')*D('.7'),D('84000'))
check(D('120000')*D('.3'),D('36000'))
check(min(D('84000'),D('150000')-D('100000')),D('50000'))
check(min(D('36000'),D('150000')-D('140000')),D('10000'))
check(D('90000')-D('30000'),D('60000'))
check(len(range(2026,2034)),8)
check(len(range(2024,2032)),8)
print(f'{checks} Credit teaching calculation checks passed')
