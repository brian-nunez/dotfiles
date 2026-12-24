# Coverage map

Use this to spot gaps. It is a menu, not a queue.

## Problems: building blocks

Small implementations that larger problems depend on.

- Sorting: merge sort, quicksort, heapsort
- Quickselect
- Binary search, including first and last position
- Binary heap: push, pop, heapify
- Graph BFS, DFS (recursive and iterative), topological sort, Dijkstra
- Union-find with path compression and union by rank
- Trie: insert, search, prefix
- LRU cache
- Reverse a linked list, detect a cycle
- Tree traversals: recursive, iterative, level order

## Problems: one per pattern

| Pattern | Good first card |
| ------- | --------------- |
| Hashing | Group Anagrams |
| Two pointers | 3Sum |
| Sliding window | Longest Substring Without Repeating Characters |
| Monotonic stack | Daily Temperatures |
| Binary search on the answer | Koko Eating Bananas |
| Linked list | Merge K Sorted Lists |
| Trees | Lowest Common Ancestor of a BST |
| Heap | Find Median From Data Stream |
| Backtracking | Subsets |
| Graphs | Number of Islands |
| 1-D dynamic programming | House Robber |
| 2-D dynamic programming | Longest Common Subsequence |
| Intervals | Merge Intervals |
| Greedy | Jump Game |

## Theory

- Steps of each algorithm above, in order
- Average and worst-case complexity, and the input that triggers the worst case
- Which sorts are stable, and which are in place
- Pattern recognition: "sorted array, find a pair" points to which pattern?
- Choosing: BFS or DFS, heap or sort, memoization or tabulation
- Why Dijkstra fails with negative edges
- Why building a heap is O(n)
- Invariants: what is always true at the top of a binary search loop?
- Hash map collisions and worst-case lookup
- Go specifics: slice aliasing, append growth, map iteration order,
  `container/heap`
