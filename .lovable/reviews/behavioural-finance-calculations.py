"""Reproduce hypothetical teaching arithmetic; not forecasts or product advice."""
from math import isclose
checks = {
 'visible winners': (8/10*100,80),
 'reference sample': (110/200*100,55),
 'cash capacity gap': (450000-400000,50000),
 'recovery from a 20 percent fall': ((100000/80000-1)*100,25),
 'weighted hypothetical payoff': (.7*5000-.3*15000,-1000),
 'debt versus cash simple annual gap': (50000*(.18-.05),6500),
 'missed contributions without returns': (2000*6,12000),
 'recovery from 600 to 1000': ((1000/600-1)*100,66.6666666667),
 'turnover cost gap': (12*200-2*200,2000),
 'rise then fall': (100*1.3*.7,91),
 'hypothetical IPO gain percentage': (50/200*100,25),
 'contribution affordability shortfall': (60000+12000+10000-80000,2000),
 'household priority gap': (70000+40000-100000,10000),
 'net uncertain proposal benefit': (10000-3000-2000,5000),
 'equity after decline': (600000*.75,450000),
 'equity weight after decline': (450000/850000*100,52.9411764706),
 'conditional internal rebalancing transfer': (.6*850000-450000,60000),
 'six month household deficit': ((60000-55000)*6,30000),
 'fresh contribution equity weight': (550000/950000*100,57.8947368421),
 'conditional additional transfer': (.6*950000-550000,20000),
}
for name,(actual,expected) in checks.items():
 assert isclose(actual,expected,rel_tol=1e-9,abs_tol=1e-7),(name,actual,expected)
print(f'{len(checks)} teaching arithmetic checks passed')
