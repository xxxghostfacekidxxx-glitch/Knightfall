import unittest
from continue_train import assess
class TestGate(unittest.TestCase):
    def test_pass(self):
        self.assertTrue(assess({'a':2,'b':3,'new':4},{'a':2.01,'b':2.99,'new':3.8},['a','b'],'new')['eligible'])
    def test_legacy_regression(self):
        self.assertFalse(assess({'a':2,'new':4},{'a':2.04,'new':1},['a'],'new')['eligible'])
    def test_new_flat(self):
        self.assertFalse(assess({'a':2,'new':4},{'a':1.8,'new':4},['a'],'new')['eligible'])
    def test_nonfinite(self):
        with self.assertRaises(ValueError):assess({'a':2,'new':4},{'a':2,'new':float('nan')},['a'],'new')
    def test_missing_domain(self):
        with self.assertRaises(ValueError):assess({'a':2,'new':4},{'new':3},['a'],'new')
if __name__=='__main__':unittest.main()
