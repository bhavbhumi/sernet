"""Exact arithmetic and receipt-threshold boundaries for hypothetical Gifts examples."""
from decimal import Decimal as D
import unittest

def money_inclusion(receipts):
    total=sum(receipts,D(0))
    return total if total>D(50000) else D(0)
def property_difference(consideration,stamp):
    difference=stamp-consideration
    return difference if difference>max(D(50000),consideration*D('0.10')) else D(0)
class GiftsExamples(unittest.TestCase):
    def test_money_whole_amount_above_threshold(self):self.assertEqual(money_inclusion([D(30000),D(25000)]),D(55000))
    def test_money_exact_threshold(self):self.assertEqual(money_inclusion([D(30000),D(20000)]),D(0))
    def test_money_below_threshold(self):self.assertEqual(money_inclusion([D(30000),D(19000)]),D(0))
    def test_property_difference_above_tolerance(self):self.assertEqual(property_difference(D(2000000),D(2250000)),D(250000))
    def test_property_equal_tolerance(self):self.assertEqual(property_difference(D(2000000),D(2200000)),D(0))
    def test_property_fifty_thousand_floor(self):self.assertEqual(property_difference(D(100000),D(150000)),D(0))
    def test_spouse_interest(self):self.assertEqual(D(500000)*D('.07'),D(35000))
    def test_own_capital_interest(self):self.assertEqual(D(300000)*D('.07'),D(21000))
    def test_minor_conditional_exclusion(self):self.assertEqual(D(24000)-D(1500),D(22500))
    def test_inherited_asset_gain(self):self.assertEqual(D(900000)-D(10000)-D(400000),D(490000))
    def test_inherited_cash_interest(self):self.assertEqual(D(1000000)*D('.06'),D(60000))
    def test_gifted_shares_gain(self):self.assertEqual(D(1000)*D(300)-D(2000)-D(1000)*D(200),D(98000))
    def test_estate_allocation_a(self):self.assertEqual(D(1200000)*D('.60'),D(720000))
    def test_estate_allocation_b(self):self.assertEqual(D(1200000)*D('.40'),D(480000))
    def test_estate_reconciliation(self):self.assertEqual(D(720000)+D(480000),D(1200000))
    def test_distributed_corpus_interest(self):self.assertEqual(D(720000)*D('.06'),D(43200))
    def test_trust_interest_separate(self):self.assertEqual(D(1000000)*D('.07'),D(70000))
if __name__=='__main__':unittest.main()
