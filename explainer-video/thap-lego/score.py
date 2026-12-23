import sys;sys.path.insert(0,"_chung");from nhanh import nhanh
nhanh('thap-lego','Brick on brick','G',126,{'hook': ('move', [1, 4]), 'one': ('move', [1, 6, 4]), 'burj': ('move', [4, 1, 5]), 'top': ('big', [6, 4, 1, 5]), 'bend': ('dark', [2, 6]), 'loop': ('move', [5, 1])},**{'lead': 'violins', 'ost': 'marimba', 'motif': [(1, 0), (1, 1), (1, 2), (1, 0), (1, 1), (1, 3), (2, 2)]})
