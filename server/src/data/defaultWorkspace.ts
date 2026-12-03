import type { Prisma } from '../generated/prisma/index.js';

export const DEFAULT_ACTIVE_NODE_ID = 'file-arrays-learning';

export const DEFAULT_TOPICS: Prisma.InputJsonValue = [
  {
    id: 'folder-bit-math',
    kind: 'folder',
    name: '01. Bit Manipulation & Math',
    isExpanded: false,
    children: [
      {
        id: 'file-bit-learning',
        kind: 'file',
        fileType: 'learning',
        name: '📄 Learning: Bitwise Tricks',
        starred: false,
        updatedAt: 'Edited 2d ago',
        metadata: {
          status: 'Mastered',
          language: 'OpenJDK 21',
          spacedRepetition: 'Day 14 / Next: Thu',
          priority: 'P1 · Core Pattern',
        },
        learning: {
          bannerTag: 'BIT-LEVEL OPERATIONS',
          bannerMeta: 'JDK 21 LTS Verified',
          emoji: '⚡',
          title: "Bitwise Masks, Two's Complement & Kernighan's Loop",
          subtitle:
            'Constant-time parity checks, bitmask DP state compression, and unsigned right shifts in Java.',
          calloutTitle: 'Architectural Catch: Signed vs Unsigned Shifts',
          calloutBody:
            'Java has no unsigned integer primitives except `char`. Always use `>>>` instead of `>>` when scanning all 32 bits of an `int` so negative values do not sign-extend infinitely.',
          sections: [
            {
              id: 'sec-bit-01',
              indexLabel: '01',
              heading: "Brian Kernighan's Set-Bit Elimination",
              body: 'Clearing the lowest set bit with `n & (n - 1)` iterates strictly over the number of set bits `k` rather than all 32 bit positions.',
              codeSnippet: {
                filename: 'BitOps.java (OpenJDK)',
                code: `public int countSetBits(int n) {
    int count = 0;
    while (n != 0) {
        n &= (n - 1); // Clears lowest set bit
        count++;
    }
    return count;
}`,
              },
            },
          ],
        },
      },
      {
        id: 'file-bit-questions',
        kind: 'file',
        fileType: 'questions',
        name: '📝 Questions: Bitwise Core',
        starred: false,
        updatedAt: 'Edited 2d ago',
        metadata: {
          status: 'Mastered',
          language: 'OpenJDK 21',
          spacedRepetition: 'Day 14 / Next: Thu',
          priority: 'P1 · Core Pattern',
        },
        questions: [
          {
            id: 'q-bit-1',
            number: 136,
            title: 'Single Number',
            difficulty: 'Easy',
            pattern: 'XOR Cancellation',
            complexity: 'O(n) time · O(1) space',
            status: 'Solved',
            notes: 'XOR is associative and commutative: a ^ a = 0.',
          },
          {
            id: 'q-bit-2',
            number: 338,
            title: 'Counting Bits',
            difficulty: 'Easy',
            pattern: 'DP + Lowest Set Bit',
            complexity: 'O(n) time · O(n) space',
            status: 'Solved',
            notes: 'dp[i] = dp[i >> 1] + (i & 1).',
          },
        ],
      },
    ],
  },
  {
    id: 'folder-arrays-hashing',
    kind: 'folder',
    name: '02. Arrays & Hashing',
    isExpanded: true,
    children: [
      {
        id: 'file-arrays-learning',
        kind: 'file',
        fileType: 'learning',
        name: '📄 Learning: ArrayList Internals',
        starred: true,
        updatedAt: 'Edited 14m ago',
        metadata: {
          status: 'Mastered',
          language: 'OpenJDK 21',
          spacedRepetition: 'Day 4 / Next: Sunday',
          priority: 'P0 · High Frequency',
        },
        learning: {
          bannerTag: 'CORE THEORY DEEP DIVE',
          bannerMeta: 'JDK 21 LTS Verified',
          emoji: '☕',
          title: 'Java Arrays, Memory Layout & Hash Collisions',
          subtitle:
            'Internal memory mechanics of Java arrays, amortized dynamic resizing, and how HashMap handles bucket collisions via red-black trees.',
          calloutTitle:
            'Architectural Catch: Primitive vs Reference Array Memory Footprint',
          calloutBody:
            'In HotSpot JVM 64-bit with compressed oops enabled, a primitive `int[]` array is contiguous memory (16B header + 4B per element). By contrast, `Integer[]` stores object pointers (4B each) that point to discrete heap objects (16B each + 8B padding), inducing massive cache miss penalties during sequential linear scans.',
          sections: [
            {
              id: 'sec-arr-01',
              indexLabel: '01',
              heading: 'ArrayList Amortized Doubling Equation',
              body: 'When adding an element to an `ArrayList` that has reached capacity, Java creates a new internal backing array. The growth calculation is performed using bitwise right-shift for 50% capacity extension:',
              codeSnippet: {
                filename: 'ArrayList.java (OpenJDK)',
                code: `private int newCapacity(int minCapacity) {
    // Bitwise right-shift is equivalent to oldCapacity / 2
    int oldCapacity = elementData.length;
    int newCapacity = oldCapacity + (oldCapacity >> 1);

    if (newCapacity - minCapacity <= 0) {
        if (elementData == DEFAULTCAPACITY_EMPTY_ELEMENTDATA)
            return Math.max(DEFAULT_CAPACITY, minCapacity);
        return minCapacity;
    }
    return (newCapacity - MAX_ARRAY_SIZE <= 0)
        ? newCapacity
        : hugeCapacity(minCapacity);
}`,
              },
            },
            {
              id: 'sec-arr-02',
              indexLabel: '02',
              heading: 'HashMap Bucket Collisions & Treeification',
              body: 'Since JDK 8, `HashMap` mitigates worst-case `O(n)` hash collision chains by converting linked buckets into balanced Red-Black Trees (`TreeNode`) once `TREEIFY_THRESHOLD` (8) is reached and table capacity is at least `MIN_TREEIFY_CAPACITY` (64).',
              bullets: [
                'Hash spreading applies `(h = key.hashCode()) ^ (h >>> 16)` so upper bits influence low-capacity bucket masks.',
                'Table capacity is always a power of two, allowing fast bitwise index computation via `(n - 1) & hash`.',
                'Pre-size maps with `HashMap.newHashMap(expectedSize)` in Java 19+ to prevent intermediate rehash allocations.',
              ],
              codeSnippet: {
                filename: 'HashMapLookup.java (OpenJDK)',
                code: `static final int hash(Object key) {
    int h;
    // Spread upper 16 bits downward to reduce low-mask collisions
    return (key == null) ? 0 : (h = key.hashCode()) ^ (h >>> 16);
}

public int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> seen = HashMap.newHashMap(nums.length);
    for (int i = 0; i < nums.length; i++) {
        int complement = target - nums[i];
        Integer prevIndex = seen.get(complement);
        if (prevIndex != null) {
            return new int[] { prevIndex, i };
        }
        seen.put(nums[i], i);
    }
    return new int[0];
}`,
              },
            },
          ],
        },
      },
      {
        id: 'file-arrays-questions',
        kind: 'file',
        fileType: 'questions',
        name: '📝 Questions: Blind 75 Core',
        starred: false,
        updatedAt: 'Edited 1h ago',
        metadata: {
          status: 'In Progress',
          language: 'OpenJDK 21',
          spacedRepetition: 'Day 2 / Next: Tomorrow',
          priority: 'P0 · High Frequency',
        },
        questions: [
          {
            id: 'q-arr-1',
            number: 1,
            title: 'Two Sum',
            difficulty: 'Easy',
            pattern: 'Complement HashMap',
            complexity: 'O(n) time · O(n) space',
            status: 'Solved',
            notes:
              'Use HashMap.newHashMap(nums.length) in JDK 21 to avoid resizing.',
            javaSolution: {
              filename: 'TwoSum.java',
              code: `public int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> indexByValue = HashMap.newHashMap(nums.length);
    for (int i = 0; i < nums.length; i++) {
        int needed = target - nums[i];
        if (indexByValue.containsKey(needed)) {
            return new int[] { indexByValue.get(needed), i };
        }
        indexByValue.put(nums[i], i);
    }
    throw new IllegalArgumentException("No solution");
}`,
            },
          },
          {
            id: 'q-arr-2',
            number: 49,
            title: 'Group Anagrams',
            difficulty: 'Medium',
            pattern: 'Frequency Signature Key',
            complexity: 'O(n · k) time · O(n · k) space',
            status: 'Solved',
            notes:
              'Avoid O(k log k) sorting per word by building a fixed 26-char count key.',
            javaSolution: {
              filename: 'GroupAnagrams.java',
              code: `public List<List<String>> groupAnagrams(String[] strs) {
    Map<String, List<String>> groups = new HashMap<>();
    int[] counts = new int[26];
    for (String word : strs) {
        Arrays.fill(counts, 0);
        for (int i = 0; i < word.length(); i++) {
            counts[word.charAt(i) - 'a']++;
        }
        String key = Arrays.toString(counts);
        groups.computeIfAbsent(key, ignored -> new ArrayList<>()).add(word);
    }
    return new ArrayList<>(groups.values());
}`,
            },
          },
          {
            id: 'q-arr-3',
            number: 238,
            title: 'Product of Array Except Self',
            difficulty: 'Medium',
            pattern: 'Prefix & Suffix Pass',
            complexity: 'O(n) time · O(1) extra space',
            status: 'Solved',
            notes:
              'Store prefix products directly in output array, then sweep right with running suffix scalar.',
          },
          {
            id: 'q-arr-4',
            number: 128,
            title: 'Longest Consecutive Sequence',
            difficulty: 'Medium',
            pattern: 'HashSet Sequence Start',
            complexity: 'O(n) time · O(n) space',
            status: 'Attempted',
            notes:
              'Only expand upward when !set.contains(num - 1) so each element is visited at most twice.',
          },
          {
            id: 'q-arr-5',
            number: 347,
            title: 'Top K Frequent Elements',
            difficulty: 'Medium',
            pattern: 'Bucket Sort Frequency',
            complexity: 'O(n) time · O(n) space',
            status: 'Todo',
            notes: 'Bucket array indexed by frequency beats O(n log k) min-heap.',
          },
        ],
      },
      {
        id: 'folder-two-pointers',
        kind: 'folder',
        name: 'Two Pointers & Window',
        isExpanded: true,
        children: [
          {
            id: 'file-tp-learning',
            kind: 'file',
            fileType: 'learning',
            name: '📄 Learning Notes',
            starred: false,
            updatedAt: 'Edited 3d ago',
            metadata: {
              status: 'In Progress',
              language: 'OpenJDK 21',
              spacedRepetition: 'Day 3 / Next: Fri',
              priority: 'P0 · High Frequency',
            },
            learning: {
              bannerTag: 'MONOTONIC WINDOW INVARIANT',
              bannerMeta: 'JDK 21 LTS Verified',
              emoji: '🪟',
              title: 'Sliding Window & Converging Pointer Invariants',
              subtitle:
                'Amortized O(n) traversal by enforcing monotonic expansion and contraction conditions across contiguous subarrays.',
              calloutTitle: 'Architectural Catch: Window Shrink Condition',
              calloutBody:
                'Always clarify whether the `while` loop shrinks until the window becomes **valid** (longest subarray problems) or shrinks while valid to minimize length (shortest subarray problems).',
              sections: [
                {
                  id: 'sec-tp-01',
                  indexLabel: '01',
                  heading: 'Canonical Variable-Size Sliding Window',
                  body: 'Both `left` and `right` pointers advance monotonically from `0` to `n - 1`, guaranteeing each element enters and leaves the window state at most once.',
                  codeSnippet: {
                    filename: 'MinSubarrayLen.java',
                    code: `public int minSubArrayLen(int target, int[] nums) {
    int left = 0;
    int sum = 0;
    int best = Integer.MAX_VALUE;

    for (int right = 0; right < nums.length; right++) {
        sum += nums[right];
        while (sum >= target) {
            best = Math.min(best, right - left + 1);
            sum -= nums[left++];
        }
    }
    return best == Integer.MAX_VALUE ? 0 : best;
}`,
                  },
                },
              ],
            },
          },
          {
            id: 'file-tp-questions',
            kind: 'file',
            fileType: 'questions',
            name: '📝 Questions',
            starred: false,
            updatedAt: 'Edited 3d ago',
            metadata: {
              status: 'In Progress',
              language: 'OpenJDK 21',
              spacedRepetition: 'Day 3 / Next: Fri',
              priority: 'P0 · High Frequency',
            },
            questions: [
              {
                id: 'q-tp-1',
                number: 15,
                title: '3Sum',
                difficulty: 'Medium',
                pattern: 'Sorted Converging Pointers',
                complexity: 'O(n²) time · O(1) space',
                status: 'Solved',
                notes:
                  'Skip duplicate anchors and duplicate left/right values after match.',
              },
              {
                id: 'q-tp-2',
                number: 11,
                title: 'Container With Most Water',
                difficulty: 'Medium',
                pattern: 'Greedy Height Pruning',
                complexity: 'O(n) time · O(1) space',
                status: 'Solved',
                notes: 'Always advance the shorter wall inward.',
              },
              {
                id: 'q-tp-3',
                number: 76,
                title: 'Minimum Window Substring',
                difficulty: 'Hard',
                pattern: 'Frequency Deficit Counter',
                complexity: 'O(n + m) time · O(1) space',
                status: 'Attempted',
                notes:
                  'Use int[128] ASCII array instead of HashMap<Character, Integer>.',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'folder-linked-lists',
    kind: 'folder',
    name: '03. LinkedLists & Fast/Slow',
    isExpanded: false,
    children: [
      {
        id: 'file-ll-learning',
        kind: 'file',
        fileType: 'learning',
        name: '📄 Learning: Sentinel & Floyd Cycle',
        starred: false,
        updatedAt: 'Edited 5d ago',
        metadata: {
          status: 'Review Due',
          language: 'OpenJDK 21',
          spacedRepetition: 'Overdue · Review Today',
          priority: 'P1 · Core Pattern',
        },
        learning: {
          bannerTag: 'POINTER MANIPULATION',
          bannerMeta: 'JDK 21 LTS Verified',
          emoji: '🔗',
          title: "Sentinel Head Nodes & Floyd's Tortoise-Hare Proof",
          subtitle:
            'Eliminating null-head edge cases with stack-allocated dummy nodes and detecting cycles in O(1) auxiliary space.',
          calloutTitle: 'Architectural Catch: Reference Rewiring Order',
          calloutBody:
            'Before reassigning `curr.next = prev`, always cache `ListNode next = curr.next` locally. In cycle detection, guard `fast != null && fast.next != null` before advancing `fast.next.next`.',
          sections: [
            {
              id: 'sec-ll-01',
              indexLabel: '01',
              heading: 'In-Place Iterative Reversal',
              body: 'Iterative reversal runs in `O(1)` stack space, avoiding `StackOverflowError` on lists exceeding ~10,000 nodes in default HotSpot 1MB thread stacks.',
              codeSnippet: {
                filename: 'ReverseList.java',
                code: `public ListNode reverseList(ListNode head) {
    ListNode prev = null;
    ListNode curr = head;
    while (curr != null) {
        ListNode nextTemp = curr.next;
        curr.next = prev;
        prev = curr;
        curr = nextTemp;
    }
    return prev;
}`,
              },
            },
          ],
        },
      },
    ],
  },
  {
    id: 'folder-trees-bst',
    kind: 'folder',
    name: '04. Trees & Binary Search Trees',
    isExpanded: false,
    children: [
      {
        id: 'file-trees-learning',
        kind: 'file',
        fileType: 'learning',
        name: '📄 Learning: DFS & BFS Traversals',
        starred: false,
        updatedAt: 'Edited 6d ago',
        metadata: {
          status: 'In Progress',
          language: 'OpenJDK 21',
          spacedRepetition: 'Day 6 / Next: Mon',
          priority: 'P0 · High Frequency',
        },
        learning: {
          bannerTag: 'RECURSION & LEVEL ORDER',
          bannerMeta: 'JDK 21 LTS Verified',
          emoji: '🌲',
          title: 'Binary Tree Traversals, Morris & BST Validation',
          subtitle:
            'Choosing between recursive post-order aggregation, ArrayDeque BFS level snapshots, and bounded range invariants.',
          calloutTitle: 'Architectural Catch: ArrayDeque vs LinkedList for BFS',
          calloutBody:
            'Prefer `new ArrayDeque<>()` over `new LinkedList<>()` for BFS queues in Java. `ArrayDeque` uses a contiguous circular array with zero per-node wrapper object allocations and superior CPU cache locality.',
          sections: [
            {
              id: 'sec-tree-01',
              indexLabel: '01',
              heading: 'Bounded BST Invariant Validation',
              body: 'Checking only `left.val < root.val < right.val` fails on deep subtrees. Pass explicit `long` min/max bounds to handle `Integer.MIN_VALUE` and `Integer.MAX_VALUE` cleanly.',
              codeSnippet: {
                filename: 'ValidateBST.java',
                code: `public boolean isValidBST(TreeNode root) {
    return validate(root, Long.MIN_VALUE, Long.MAX_VALUE);
}

private boolean validate(TreeNode node, long min, long max) {
    if (node == null) return true;
    if (node.val <= min || node.val >= max) return false;
    return validate(node.left, min, node.val)
        && validate(node.right, node.val, max);
}`,
              },
            },
          ],
        },
      },
    ],
  },
  {
    id: 'folder-dp',
    kind: 'folder',
    name: '05. Dynamic Programming',
    isExpanded: false,
    children: [
      {
        id: 'file-dp-learning',
        kind: 'file',
        fileType: 'learning',
        name: '📄 Learning: State Compression',
        starred: false,
        updatedAt: 'Edited 1w ago',
        metadata: {
          status: 'Not Started',
          language: 'OpenJDK 21',
          spacedRepetition: 'Day 1 / Unscheduled',
          priority: 'P0 · High Frequency',
        },
        learning: {
          bannerTag: 'OPTIMAL SUBSTRUCTURE',
          bannerMeta: 'JDK 21 LTS Verified',
          emoji: '🧩',
          title: '0/1 Knapsack, Unbounded Transitions & Rolling Arrays',
          subtitle:
            'Compressing 2D DP tables into 1D primitive arrays by reversing inner loop traversal direction.',
          calloutTitle: 'Architectural Catch: Inner Loop Direction',
          calloutBody:
            'For **0/1 Knapsack** (each item used at most once), iterate capacity backwards (`c = W` down to `weight`) so state `dp[c - weight]` reflects the previous row. For **Unbounded Knapsack**, iterate forward.',
          sections: [
            {
              id: 'sec-dp-01',
              indexLabel: '01',
              heading: '1D Rolling Knapsack Template',
              body: 'Space complexity drops from `O(n · W)` to `O(W)` with zero heap allocation overhead beyond a single `int[]`.',
              codeSnippet: {
                filename: 'Knapsack01.java',
                code: `public int knapsack(int[] weights, int[] values, int capacity) {
    int[] dp = new int[capacity + 1];
    for (int i = 0; i < weights.length; i++) {
        for (int c = capacity; c >= weights[i]; c--) {
            dp[c] = Math.max(dp[c], dp[c - weights[i]] + values[i]);
        }
    }
    return dp[capacity];
}`,
              },
            },
          ],
        },
      },
    ],
  },
];
