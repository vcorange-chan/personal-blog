---
title: "《神经网络可解释性的数学：一些直觉与问题》 / Toward a Mathematics of Neural Network Interpretability: Intuitions and Open Questions"
date: 2026-12-03
category: math
subcategory: ai-interpretability
tags:
  - neural-networks
  - interpretability
  - representation-theory
  - category-theory
  - topology
  - scaling-laws
  - open-problems
lang: zh
description: "一次深夜讨论的笔记：我的想法和直觉，各自对应的前人工作，以及一个开放问题（问题 1）。中英双语。 / Notes from a late-night discussion: my intuitions, the prior work behind each, and one open question (Problem 1). Bilingual."
draft: false
---

> 语言 / Language：[中文](#中文) · [English](#english) · [参考文献 / References](#references)
>
> 这是我在 2026 年 12 月 2 日深夜到 12 月 3 日凌晨的一次讨论笔记。我提想法，对方帮我对照前人工作、指出哪里说得不准。文中"我的直觉"是我当时的想法，"修正后"是讨论后更准确的版本。我没有证明任何新东西，这些只是问题和方向。这是修订版：初稿经过四份独立审阅，我改正了其中成立的问题（主要是问题 1 的表述，以及一批过于笼统的说法）。
>
> *These are notes from a discussion on the night of 2–3 December 2026. I proposed ideas; the discussion matched them to prior work and pointed out where I was imprecise. "My intuition" is what I thought at the time; "Refined" is the more accurate version after discussion. I prove nothing new here. These are questions and directions. This is a revised version: the first draft went through four independent reviews, and I fixed the points that held up (mainly how Problem 1 is stated, and a number of claims that were too broad).*

<a id="中文"></a>

# 中文

## 问题 1

### 设定

- **任务。** 输入空间 $X$ 上有数据分布 $\mathcal{D}_X$。任务是一个条件分布 $K(dy\mid x)$（"正确的输出分布"），输出空间是 $Y$。只匹配类别标签不够：两个网络可以给出完全相同的标签，但对标签的置信度不同（0.6 和 0.9），它们完成的是不同的任务。
- **对称。** 一个群 $G$ 同时作用在 $X$ 和 $Y$ 上，并且**任务本身**在 $G$ 下是对称的：$\mathcal{D}_X$ 在 $G$ 下不变，$K(g\cdot y\mid g\cdot x)=K(y\mid x)$。只有输入分布有对称性还不够，任务也要有。（例：$X=\{-1,1\}$ 上的均匀分布在反射下不变，但任务 $Y=X$ 在输出上也得跟着反射才算对称。）$G$ 作用在预测器 $f:X\to Y$ 上的方式是 $(g\cdot f)(x)=g\cdot f(g^{-1}x)$。
- **模型类。** 一族架构 $\mathcal{A}$。每个架构 $A$ 有参数空间 $\Theta_A$ 和实现映射 $\Phi_A:\Theta_A\to Y^X$，$\Phi_A(\theta)=F_A(\theta,\cdot)$。
- **等价。** 两个网络等价，如果它们在 $\mathcal{D}_X$ 几乎处处给出同一个预测（同一个条件分布），或者只差 $G$ 的一个作用。
- **冗余。** 参数对称（同层神经元换位置；ReLU 网络里，对 $c>0$，把一个神经元的输入权重**和偏置**都乘 $c$，再把它所有的输出权重除以 $c$）；死神经元，或者互相抵消的神经元；多余的宽度。
- **复杂度。** 模型类上的一个度量 $\kappa$，比如参数个数或描述长度。选哪个度量，本身就是问题的一部分。

### 问题

**问题 1。** 给定 $(\mathcal{D}_X, K, G)$、一个架构族和一个复杂度度量 $\kappa$：是否存在一个标准代表 $N^\ast$，使得它在所有完成该任务的网络里 $\kappa$ 最小，并且**每个**完成该任务的网络都能由 $N^\ast$ 经过明确列出的"冗余操作"（参数对称、加宽、加死神经元、$G$ 的作用）得到？而且这个代表要**跨架构**是标准的，不是只在某一个固定架构里。

**伴随问题 1′。** 表示怎么组合、怎么分解？

我的类比是：

$$ \text{神经网络} : \text{它实现的函数（条件分布）} \;=\; \text{矩阵} : \text{线性算子} $$

矩阵是线性算子在某组基下的表示，换基以后矩阵变了，算子没变。线性代数里，"最简表示"对应若尔当标准形（在代数闭域或分裂域上，除了块的顺序是唯一的），而不是总能对角化；"表示的分解"对应直和。要小心两种"组合"不是一回事：网络的**串联**（加深）像矩阵乘法，**并联**（加宽，直和）是分块。我问的是：网络有没有标准形？有没有"不可约"的块？"不可约"是相对于什么操作而言的？

### 已知什么，开放什么

初稿里我写"没有找到现成的标准形结果"，这不准确。**固定函数、固定架构时，参数层面的标准形已经有很多结果**，称为可辨识性（identifiability）：

- Sussmann 证明，单隐层 tanh 网络里，满足不可约条件的"最小网络"，其权重由整个输入输出函数决定，至多差神经元的置换和符号翻转 [[R50]](#r50)。
- Albertini 和 Sontag 推广到更一般的激活函数 [[R51]](#r51)；Fefferman 推广到多层 tanh 网络（在一般性条件下） [[R52]](#r52)。
- Phuong 和 Lampert：对宽度不增的 ReLU 架构，构造出一个网络，使得保持函数不变的参数变换只有置换和正缩放 [[R53]](#r53)。
- Vlačić 和 Bölcskei：对一般的激活函数，用激活函数的仿射对称性描述所有给出同一函数的前馈网络（也是在一般性条件下） [[R54]](#r54)。Stock 和 Gribonval 对 ReLU 做了精确的可辨识性分析 [[R55]](#r55)。
- 但这不是全部：Grigsby、Lindsey 和 Rolnick 指出，ReLU 网络有时还有"隐藏对称性"，不止置换和缩放；不过只要每层都不比输入窄，就存在没有隐藏对称性的参数 [[R56]](#r56)。
- 过参数化的一面：Şimşek 等人证明，如果最小宽度的网络达到零损失，那么每层多加一个神经元，原来互相孤立的最小值就连成一个流形，并具体描述了这个流形 [[R57]](#r57)。这很接近"最小网络加冗余"。
- 经验上：不同的训练结果在量出置换对称性之后，更接近线性连通 [[R73]](#r73)，也可以实际用置换把它们对齐 [[R74]](#r74)。

另一半是"数据的对称性 $G$"如何进入。这里有等变网络的结构结果：给定群作用，等变的层必须是什么形式 [[R60]](#r60) [[R61]](#r61)；以及概率对称性和不变网络的关系 [[R59]](#r59)。Higgins 等人用群表示论给出"解耦表示"的定义 [[R58]](#r58)。Locatello 等人证明，在没有额外归纳偏置时，纯无监督的解耦表示在他们的设定里不可能 [[R29]](#r29)；这说明在**表示学习**的设定里需要额外假设，但它不能直接推出我这里的问题（监督的输入输出等价）里"对称群必需"。

**所以真正开放的，我认为是这一块：** 把上面这些结果拼起来，给定数据分布和任务的对称性，在**跨架构**的意义下，是否有一个规范的最简代表？我没有证明，也没有找到有人证明过。我没有做完整的文献检索，所以不敢说"没人做过"。我只能说，上面这些是我找到的最接近的结果，它们各自需要额外假设（固定架构、一般性条件、特定激活函数），没有一个直接回答合起来的问题。

## 我的想法，和对应的前人工作

### 1. 研究输出分布和不变量，而不是个别模型

**我的直觉。** 同样的输入，模型两次可能输出不同的结果，所以不该研究"一个确定的结果"，该研究"结果的概率分布"：它有什么特征，由什么决定，是不是闭合的空间，有没有不变量。每个训练好的模型只是一个特定的"构型"，像一个具体的矩形；应该研究"矩形"，找统一的定义，就像研究平面几何而不是某个具体的图形。我还觉得特征归因、反事实解释这类解释"没必要"。

**修正后。** 在固定权重、固定推理方式和上下文之后，随机性来自抽样这一步。网络的一次前向计算给出一个**确定的**概率分布（比如下一个词的分布），然后才抽样。生成一整段文字时，是每个 token 都抽样一次，整段的分布是这些条件分布的乘积。所以"分布本身固定"是对的，但是"按 token"成立；温度为 0（贪心解码）时输出基本也固定。这样一来，特征归因和反事实解释解释的是被选中的那个分数（比如某个类别的概率），并不是没必要。"研究分布的结构"这个方向仍然是对的。

**前人工作。**
- 预测分布的统计量：语义熵，在含义相同的答案聚类上算熵 [[R39]](#r39)。预测分布和真实结果频率的比较：校准 [[R38]](#r38)。这是两种不同的东西。
- 深度学习理论 [[R33]](#r33) 主要研究的是随机初始化下，网络输出的分布，不是训练好的模型的 $p(y\mid x)$。
- 机制可解释性的"电路" [[R40]](#r40)。
- 跨模型的经验规律：缩放定律 [[R20]](#r20)，表示趋同 [[R25]](#r25)（见第 9 条）。它们是经验规律或假说，不是定理。

### 2. 网络是连接图：组合数学加代数，找"标准图"

**我的直觉。** 网络是点和边组成的图。研究它应该用组合数学加代数：先找一些"标准的基本图"，再研究特征怎么随参数变化。

**修正后。** 数学里正好有一个现成的对象：**箭图表示**（quiver representation）。箭图是有向图，它的一个表示是每个点放一个向量空间、每条边放一个线性映射。
- Armenta 和 Jodoin 证明，神经网络可以看成"带激活函数的箭图表示"，这个写法能覆盖全连接、卷积、残差、批归一化、池化等，并且给出了数据如何映射到模空间（moduli space）的一个模型 [[R1]](#r1)。从摘要看，这主要是一个新的数学语言和一套构造；我没有看到它已经推出关于真实模型的新预测。经典箭图表示论只处理线性映射，ReLU 这类非线性要靠他们加进去的激活结构。
- **Gabriel 定理**：对有限连通箭图，考虑有限维表示：在同构意义下只有有限个不可分解表示，当且仅当它的底图（去掉方向）是 A、D、E 型的单边 Dynkin 图 [[R2]](#r2)。这个判据对任意域都成立；很多教材为了省事在代数闭域上叙述（例如 [Brion 的讲义](https://www-fourier.univ-grenoble-alpes.fr/~mbrion/notes_quivers_rev.pdf)，里面说明了这一点）。它说明"图的形状决定表示有多复杂"。放到神经网络上要小心：一串单个神经元（链）是 A 型；但只要两层相邻、每层至少 2 个神经元并且全连接，底图就有圈（比如 4 个点的圈），不是 Dynkin 图。所以对真实的网络，这只是精神上的启发，不能直接套用。
- 图结构：You、Leskovec 等人把网络画成"关系图"。在他们测试的架构和训练预算里，性能和关系图的聚类系数、平均路径长度有关，好的图落在一个"甜区" [[R3]](#r3)。这是经验规律，不是定理。

### 3. 范畴论的视角

**我的直觉。** 图加代数，再往上一层，大概就是范畴论。

**修正后。** 对，在线性的情形：箭图生成一个自由范畴，箭图的（线性）表示就是从这个范畴到向量空间范畴的函子。非线性的层不能直接这样编码，要加额外结构。

**前人工作。**
- Fong、Spivak、Tuyéras：对一种具体的基于梯度的学习规则，构造了一个到"学习器"范畴的（对称幺半）函子，反向传播就在其中 [[R7]](#r7)。
- Cruttwell 等人：用"透镜"（lens）和"带参数的映射"（Para）统一描述基于梯度的学习，包括各种优化器 [[R8]](#r8)。
- Gavranović 等人：提出用单子（monad）的代数统一描述各种架构，并用形式化的例子说明。这是一篇立场论文：提出一个研究纲领，不是证明一个大定理 [[R9]](#r9)。
- 综述 [[R10]](#r10) 适合当入口。

**我自己的印象**（只是我读到这几篇之后的印象，不是对整个领域的评价）：这几项工作很擅长统一语言、说清楚东西怎么组合；我还没有在里面看到关于训练好的模型的、可检验的新预测。

### 4. 分类是一个映射，不是双射

**我的直觉。** 把分类器看成数据空间到标签的映射，我最初想到"双射"，还问它连不连续、定义域是哪个空间、一个品种是不是对应一个维度。

**修正后。**
- **不是双射，是一个满射，它的纤维划分了输入空间。** 无数张不同的狗图都映射到"狗"，所以不是单射。分类器按"被判成什么"把图像空间分成几块，每一块是一个类别的原像。（这是集合论意义上的商 $X/\!\sim$。拓扑学里的"商映射"还要求连续，而取最大概率那一步不连续，所以我不用"商映射"这个词。）值得研究的是这些区域的形状：是否连通、有没有洞。Naitzat 等人追踪的是**每一类数据点云**穿过各层以后的 Betti 数，不是决策区域本身；他们在实验里发现拓扑被逐层简化，ReLU 比 tanh 快 [[R11]](#r11)。这是经验观察。
- **连续吗？** logit 是连续的，所以 softmax 之后的概率是连续的。硬分类的标签，在有严格领先的地方局部不变，在并列的地方会跳变。连续也不等于稳定：对抗样本说明，人看不出的微小扰动就能改变类别 [[R12]](#r12) [[R13]](#r13)。
- **定义域是哪个空间？** 流形假设：真实数据集中在一个低维流形**附近**（不是正好在上面） [[R14]](#r14)。Fefferman 等人研究的是怎么检验这个假设；它并不保证模型只在流形附近可靠，离开流形以后表现如何是另一个问题。
- **一个品种一个维度？** 方向对，但实际更巧。模型学的特征可以组合（耳朵、毛、口鼻，这只是举例）。在玩具模型里，稀疏的特征可以用比维数更多的方向来表示，代价是特征之间互相干扰，这叫叠加（superposition） [[R15]](#r15)。

### 5. 缩放定律，和"无穷维"

**我的直觉。** 参数越多，是不是在逼近一个无穷维的对象？缩放定律是不是在说这个？

**修正后。** 这个解释不成立。在标准的 NTK 参数化下把宽度推到无穷，得到神经正切核极限，那时训练动力学由一个固定的核决定 [[R16]](#r16)。"懒惰训练"可以由输出的缩放造成，不只是宽度的问题 [[R17]](#r17)；换一种参数化，就有能学特征的无穷宽度极限 [[R18]](#r18)。所以"把宽度推到无穷"本身并不能解释大模型为什么强。更有意思的解释和我在第 4 条里想的"数据所在的空间"有关：Sharma 和 Kaplan 提出，如果模型本质上是在数据流形上做回归，那么在数据充足、模型大小是瓶颈的区域，损失随参数量 $N$ 的下降指数大约是 $\alpha \approx 4/d$（$L\propto N^{-\alpha}$，$d$ 是数据流形的内在维数，针对交叉熵和均方误差） [[R19]](#r19)。另外，缩放定律同时涉及参数量、数据量和算力，它们并不独立 [[R20]](#r20)。

### 6. 算力是预算，不是速度

**我的直觉。** 我把算力想成"算得更快"：抽象的形式不变，积分还是积分，只是累加得快慢不同。

**修正后。** 缩放定律里的算力是**总计算量**，用总浮点运算次数衡量，对稠密 Transformer 训练大约是 $C \approx 6ND$（$N$ 是参数量，$D$ 是训练的 token 数；这是近似，注意力、嵌入等会带来偏差）。设备快慢影响花多少**时间**（也会影响在时间、内存限制下能做什么）。类比积分的话，算力更像"能把区间切成多少个微元"，会影响精度，不只是速度。所以更好的抽象是把算力当**约束**：

$$ \min_{N,D} L(N,D) \quad \text{s.t.} \quad 6ND \approx C $$

Chinchilla 研究的就是这个：算力预算固定时，参数和数据怎么分配？他们的结论是，在他们拟合的范围里，两者应该大致等比例增长（每次模型翻倍，数据也翻倍，即 $N, D \propto \sqrt{C}$）[[R21]](#r21)。不同的估计方法给出的指数略有差别。

我说"抽象形式不变"，在另一个层面是对的：全批量梯度下降在步长趋于 0 时的极限是**梯度流** $\dot\theta = -\nabla L(\theta)$，全批量梯度下降是它的欧拉离散。但真实训练偏离它：步长有限、小批量带来噪声、自适应优化器等，都要用别的方程。比如，在梯度流里有守恒律，有限学习率会把它们破坏 [[R41]](#r41)。所以"算力决定沿梯度流走多远、走多细"只是一个起点。

### 7. 模型是 $F:\Theta\times X\to Y$，参数对称性在纤维里

**我的直觉。** 模型是"二对一"的映射：参数和数据一起映射到输出。

**修正后和对应。** 更准确地说，$F$ 是乘积空间上的映射（"二对一"说的是纤维的大小，不是这个意思）。写成

$$ F : \Theta \times X \to Y, \qquad \Phi:\Theta \to Y^X,\ \ \Phi(\theta)=F(\theta,\cdot) $$

两种读法通过柯里化（currying）等价：
- 固定参数 $\theta$，得到一个具体的模型 $f_\theta=\Phi(\theta)$，也就是"一个矩形"。
- 把参数当变量，得到实现映射 $\Phi$。它的像（不是 $F$ 的像，$F$ 的像在 $Y$ 里）是"所有矩形构成的集合"，即这个架构能表示的函数集。Kileel 等人对多项式激活的网络研究了它：把权重映射到多项式的系数，这个像在有限维系数空间里的 **Zariski 闭包**是一个不可约代数簇，这个簇的维数是表达能力的度量 [[R4]](#r4)。
- **纤维和轨道。** $\Phi$ 的纤维是给出同一个函数的全部参数。参数对称（置换，ReLU 的正缩放，tanh 的符号翻转等）生成的每个轨道，都落在某个纤维里。但纤维可能比一个轨道大：死神经元、互相抵消的神经元，还有 ReLU 网络里的"隐藏对称性" [[R56]](#r56)。对某些网络（比如满足 [[R53]](#r53) 的构造，或 [[R56]](#r56) 说的"没有隐藏对称性"的参数），纤维就等于一个轨道。参数对称和训练动力学的关系见 [[R41]](#r41) [[R42]](#r42)，箭图写法里的对称见 [[R1]](#r1)。
- 另外：从参数到函数的映射偏向简单的函数，这是泛化的一个解释 [[R65]](#r65)。
- "带参数的映射 $P\times X\to Y$"正是范畴论深度学习里的 Para 构造 [[R8]](#r8)。

于是问题可以这样问：$\Phi$ 的像是什么形状？纤维什么时候恰好是一个对称轨道，什么时候更大？训练时数据分布如何决定在像里走到哪一点？

### 8. Transformer：带权的完全图

**我的直觉。** Transformer 的注意力是在完全图上做带权的选择，本质上是静态的。

**修正后。**
- 对固定长度的输入，注意力可以看成 token 完全图上的消息传递，边权由输入算出来 [[R22]](#r22)。整体上 $F$ 是一个固定的函数，"动态"只是因为边权依赖输入。我说"本质上静态"是对的。
- 但这是**另一张图**：节点是 token，不是神经元，节点数随句子长度变。所以 Transformer 里有两层图：固定的神经元图，和随输入变化的 token 图。
- **不是在离散的子图里挑选。** 不加掩码时，softmax 的权重全部大于 0，没有一条边被真正删掉；每一行加起来等于 1，所以注意力矩阵是**行随机矩阵**，所有这样的矩阵构成"单纯形的乘积"（一个凸多面体），而 softmax 只会落在它的内部。掩码把一些边去掉（权重正好是 0），相当于选了这个多面体的一个面。一个具体的注意力头，不一定能取遍这个多面体里的所有点。"挑子图"只是它的离散近似。
- GPT 这类模型有因果掩码：邻接矩阵是下三角的，**包括对角线**，也就是每个 token 也看自己。去掉对角线，剩下的是严格下三角，是无环的完全有向无环图；加上对角线，就多了自环。
- 多层注意力不能简单看成"这些行随机矩阵相乘"：层与层之间还有值/输出投影、残差、归一化和 MLP。可解释性里有一种做法叫 attention rollout：把各个头平均，每层的注意力矩阵先加上单位阵（代表残差，具体是 $0.5A+0.5I$），再逐层相乘，用来估计 token 之间的信息流 [[R24]](#r24)。这是一个启发式的近似，不是对模型计算的精确分解。原始的架构见 [[R23]](#r23)。

### 9. 过程研究和结构研究

**我的直觉。** 泛化、顿悟（grokking）是**过程**研究，像分析学；不同模型学到相同的东西是**结构**研究。

**前人工作。** 下面是几个不同层次的结果，我把它们分开写：
- 泛化之谜：参数比数据多，也能在新数据上表现好，甚至能记住随机标签 [[R36]](#r36)。泛化是一个评估量，它在训练中怎么变，才是"过程"。
- 顿悟：小的算法数据集上，训练很久以后才突然泛化 [[R34]](#r34)；模加法实验里的机制解释 [[R35]](#r35)。
- 奇异学习理论：Watanabe 研究的是奇异模型里贝叶斯后验的渐近行为，包括自由能 [[R5]](#r5)，也就是贝叶斯意义下的"相变"，不是 SGD 的动力学。局部学习系数是一个估计"有效复杂度"的量 [[R6]](#r6)；用它在特定的 Transformer 里追踪训练的阶段，是 [[R37]](#r37) 的经验工作。
- 结构（普适性）：不同网络学到相似的表示 [[R43]](#r43) [[R44]](#r44)；电路的普适性是一个动机和假设 [[R40]](#r40)。在群运算这个任务里，Chughtai 等人发现网络学的是**同一类**基于表示论的算法，但具体的电路、出现的顺序是任意的，他们自己总结为"普适性的证据好坏参半" [[R45]](#r45)；另一项工作在 $S_5$、$S_6$ 上逆向工程出一种用子群（陪集）分解群乘法的算法，并指出它和 Chughtai 等人声称找到的算法不同 [[R70]](#r70)。

### 10. 架构和初始化像微分方程的初值

**我的直觉。** 架构、初始化不重要，像微分方程的初值或规划问题的初始点：只要是同一个东西，它的特征空间都一样，架构和初始化只决定"插值的效率"。可以用李代数描述有效数据：有效数据只在原点附近的一小块。

**修正后。** "不同模型趋向同一个特征空间"，和柏拉图表示假说很接近 [[R25]](#r25)，这个假说是用表示相似度来检验的假说，不是定理。但架构不完全是初值：它决定了模型**能**表示什么函数（更像微分方程的形式），也决定了哪些解更容易被找到（归纳偏置）。卷积网络通过权重共享，天然带有**平移等变性** [[R63]](#r63)（要做到平移不变，还要配合池化等读出）。Cohen 和 Welling 把它推广到别的群 [[R27]](#r27)。当目标函数确实不变时，等变模型有可以证明的严格泛化优势 [[R66]](#r66)。但"卷积网络总是比全连接网络高效很多"是经验观察，我这里没有一个普遍的定理。

李代数的直觉需要拆开说。有两个不同的对象：
- 数据流形在每一点的**切空间**，描述数据局部怎么变化。
- **对称群 $G$ 的李代数**，也就是 $G$ 在单位元处的切空间，描述无穷小的对称，也就是沿着群轨道的方向。

只有沿着群的轨道，它们才重合。几何深度学习就是用群和李群描述数据的对称性，再把它们写进架构 [[R26]](#r26)。"有效数据只在一小块"对应流形假设 [[R14]](#r14)。

### 11. 特征由"数据加任务"决定

**我的直觉。** 猫狗分类和动植物分类用同样的狗数据，输出不同。特征不是固定的，是根据任务选的。

**对应。** 这是**信息瓶颈**：给定任务 $Y$ 和随机编码 $p(z\mid x)$（$Y \to X \to Z$ 是马尔可夫链），在"保留关于 $Y$ 的信息"和"压缩 $X$"之间取舍 [[R30]](#r30) [[R31]](#r31)：

$$ \min_{p(z\mid x)} \; I(X;Z) - \beta\, I(Z;Y) $$

$\beta$ 越大，越想保留关于 $Y$ 的信息；只有在极限情形下，才得到"最小充分统计量"（保留关于 $Y$ 的全部信息，同时尽量压缩）。Achille 和 Soatto 把"对干扰因素不变"和"表示的信息最小"联系起来 [[R64]](#r64)。

用我的话说：任务决定了在数据空间上取**哪个商**。我的例子：在同一个输入空间上，细标签是"狗、猫、玫瑰"，粗标签是"动物、植物"，粗标签是细标签的函数：$y_{\text{粗}}=h\circ y_{\text{细}}$。所以粗任务诱导的划分比细任务的更粗。一个集合上所有的划分构成一个格，Shannon 早在 1953 年就把它当作"信息的格"来研究 [[R72]](#r72)。所以这个格本身不是我的发现。我没有找到的是，把它用在**神经网络的特征空间**上的版本；这一点是我的想法，不是别人的结论。对概率性的任务，序要另外定义（比如随机的"粗化"）。

**要诚实说的：** 把信息瓶颈用来解释深度学习是有争议的 [[R32]](#r32)；对确定性的网络，信息瓶颈泛函要么对几乎所有参数都是无穷大，要么是分段常数；换成随机网络、加上决策规则或换成别的代价函数，才能缓解 [[R71]](#r71)。实践里，一些预训练模型学到的特征很通用，同一套特征加一个简单的线性层，就能做很多任务，这是表示学习的核心经验 [[R46]](#r46)；但这是对特定的预训练表示和任务说的。

### 12. 全空间也是一个特征空间，但很平凡

**我的直觉。** 全空间（全部像素）就是一个特征空间。

**修正后。** 对，它信息一点不丢，任何特征都是它的函数。但它通常不是一个**好**的特征空间：对很多任务，信息是"藏着"的，用简单的方法（比如线性层）读不出来；维数太高，数据只占一小块 [[R14]](#r14)。线性可读不可读，取决于目标和数据分布。线性探针是一个诊断工具：探针成功，说明在这个探针类里信息是可读的；它不是一个"像素不可能线性读出"的定理 [[R47]](#r47)。就像任何线性算子都能用标准基写成矩阵，但那未必是最简的形式。我们要找的是更好的"基"：维数低、对称性明显、任务能线性读出。这和问题 1 **很接近**，但要把它说成同一个问题，需要先规定特征映射的代价和读出的函数类。

### 13. 有没有最简的网络？表示怎么组合？

**我的直觉。** 神经网络之于数据，像矩阵之于线性算子。该研究：有没有最简表示？表示的组合是什么？

**前人工作。** 这里"最简"至少有几种不同的意思：
- **子网络。** 大网络里有小得多的子网络，**把它们重置到原来的初始权重**再单独训练，可以达到同样的性能：彩票假说 [[R28]](#r28)。对大的网络，要重置到训练早期的某个点才行 [[R67]](#r67)。这只是"性能相当"，不是全局最小，也不是函数完全相同。
- **描述长度。** Hinton 和 van Camp 早在 1993 年就用权重的描述长度来保持网络简单 [[R62]](#r62)。实际的最小描述长度（MDL）要先固定一个模型类和编码方式 [[R49]](#r49) [[R68]](#r68)，在这个意义下它是可以算的，只是优化起来可能很难。**不可计算的是**理想化的 Kolmogorov 复杂度 [[R69]](#r69)。
- **稀疏分解。** 稀疏自编码器把激活分解成稀疏特征之和，有点像找一个"基"，但字典可以是过完备的，分解是近似的，也不一定唯一 [[R48]](#r48)。
- **解耦的否定结果：** [[R29]](#r29) 说明在它的设定里，需要额外假设；群表示论是一种可能的额外结构 [[R58]](#r58)。

## 开放问题

1. **问题 1**（上面）：给定 $(\mathcal{D}_X, K, G)$、架构族和复杂度度量，是否存在跨架构的标准最简代表，使所有完成该任务的网络都是它加明确的冗余？固定架构的情形，可辨识性文献已经有很多结果。
2. **问题 1′：** 网络的"表示"如何组合（串联、并联）、分解？"不可约"相对于哪些操作？
3. 实现映射 $\Phi:\Theta\to Y^X$ 的像是什么形状？纤维什么时候恰好是一个对称轨道，什么时候更大？训练如何由数据分布决定在像里走到哪一点？
4. 注意力的行随机矩阵多面体，哪些性质决定了模型能学会哪类规律？
5. 任务的偏序（在同一个输入空间上，用细标签和粗标签定义）和特征空间的投影，能不能严格写出来，对神经网络的特征空间能得到什么？
6. 泛化、顿悟：能不能把它们精确表述成参数空间里的过程？
7. 数据的内在维数、对称群，是否以及在什么条件下，限制缩放指数？

<a id="english"></a>

# English

## Problem 1

### Setup

- **Task.** There is a data distribution $\mathcal{D}_X$ on an input space $X$. The task is a conditional distribution $K(dy\mid x)$ (the "correct output distribution") into an output space $Y$. Matching class labels is not enough: two networks can give identical labels while assigning 0.6 and 0.9 to them, and then they solve different tasks.
- **Symmetry.** A group $G$ acts on both $X$ and $Y$, and the **task itself** is symmetric under $G$: $\mathcal{D}_X$ is $G$-invariant and $K(g\cdot y\mid g\cdot x)=K(y\mid x)$. A symmetric input distribution alone is not enough; the task has to be symmetric too. (Example: the uniform distribution on $X=\{-1,1\}$ is invariant under reflection, but the task $Y=X$ is symmetric only if the output is reflected as well.) $G$ acts on predictors $f:X\to Y$ by $(g\cdot f)(x)=g\cdot f(g^{-1}x)$.
- **Model class.** A family of architectures $\mathcal{A}$. Each architecture $A$ has a parameter space $\Theta_A$ and a realisation map $\Phi_A:\Theta_A\to Y^X$, $\Phi_A(\theta)=F_A(\theta,\cdot)$.
- **Equivalence.** Two networks are equivalent if they give the same prediction (the same conditional distribution) for $\mathcal{D}_X$-almost every input, or differ only by an action of $G$.
- **Redundancy.** Parameter symmetries (permuting neurons within a layer; in a ReLU network, for $c>0$, scale a neuron's incoming weights **and its bias** by $c$ and divide all its outgoing weights by $c$); dead neurons, or neurons that cancel each other; extra width.
- **Complexity.** A measure $\kappa$ on the model class, such as parameter count or description length. Choosing it is part of the problem.

### The problem

**Problem 1.** Given $(\mathcal{D}_X, K, G)$, a family of architectures and a complexity measure $\kappa$: is there a canonical representative $N^\ast$ with minimal $\kappa$ among all networks solving the task, such that **every** network solving the task is obtained from $N^\ast$ by explicitly listed "redundancy moves" (parameter symmetries, widening, adding dead neurons, the action of $G$)? And the representative should be canonical **across architectures**, not only within one fixed architecture.

**Companion Problem 1′.** How do representations compose and decompose?

My analogy:

$$ \text{neural network} : \text{the function (conditional distribution) it realises} \;=\; \text{matrix} : \text{linear operator} $$

A matrix is a representation of a linear operator in some basis: change the basis and the matrix changes, but the operator does not. In linear algebra, the "simplest representation" is the Jordan normal form (over an algebraically closed or splitting field, unique up to the order of the blocks), not always a diagonalisation, and "decomposition of a representation" is a direct sum. The two kinds of "composition" are different things: **serial** composition of networks (depth) is like matrix multiplication, while **parallel** composition (width, direct sum) is block structure. My questions: is there a normal form for networks? Are there "irreducible" blocks? Irreducible with respect to which operations?

### What is known, and what is open

In the first draft I wrote that I had not found existing normal-form results. That was wrong. **For a fixed function and a fixed architecture, parameter-level normal forms are well studied** under the name identifiability:

- Sussmann showed that for one-hidden-layer tanh networks, a "minimal" network satisfying the irreducibility conditions is determined by its whole input–output function, up to permuting neurons and flipping signs [[R50]](#r50).
- Albertini and Sontag extended this to more general activations [[R51]](#r51); Fefferman extended it to deep tanh networks (under generic conditions) [[R52]](#r52).
- Phuong and Lampert: for ReLU architectures with non-increasing widths, they construct a network whose only function-preserving parameter transformations are permutations and positive scalings [[R53]](#r53).
- Vlačić and Bölcskei: for general activations, they use the affine symmetries of the activation to describe all feed-forward networks that give the same function (again under generic conditions) [[R54]](#r54). Stock and Gribonval give a precise identifiability analysis for ReLU [[R55]](#r55).
- It is not the whole story: Grigsby, Lindsey and Rolnick show that ReLU networks can have "hidden symmetries" beyond permutation and scaling, although parameter settings without hidden symmetries exist whenever no layer is narrower than the input [[R56]](#r56).
- The overparameterised side: Şimşek et al. show that if a minimal-width network reaches zero loss, then adding one neuron per layer connects the previously isolated minima into one manifold, and they describe that manifold explicitly [[R57]](#r57). This is very close to "minimal network plus redundancy".
- Empirically: independently trained networks look closer to linearly connected once permutation symmetry is factored out [[R73]](#r73), and they can be aligned by permutations in practice [[R74]](#r74).

The other half is how the data symmetry $G$ enters. There are structural results on equivariant networks: given a group action, what form an equivariant layer must take [[R60]](#r60) [[R61]](#r61); and how probabilistic symmetries relate to invariant networks [[R59]](#r59). Higgins et al. use group representation theory to define "disentangled representations" [[R58]](#r58). Locatello et al. proved that without extra inductive bias, purely unsupervised disentanglement is impossible in their setting [[R29]](#r29). That says extra assumptions are needed in the **representation-learning** setting; it does not directly imply that a symmetry group is necessary for the question here (supervised input–output equivalence).

**So what I believe is genuinely open is this:** putting these pieces together, given a data distribution and the symmetry of the task, is there a canonical simplest representative in the **cross-architecture** sense? I have not proved it and I did not find a proof. I did not do an exhaustive literature search, so I cannot claim nobody has done it. All I can say is that the results above are the closest I found, and each needs extra assumptions (fixed architecture, generic conditions, particular activations); none answers the combined question directly.

## My ideas, and the prior work behind them

### 1. Study output distributions and invariants, not individual models

**My intuition.** The same input can give different outputs, so we should not study "a definite output" but "the distribution of outputs": its features, what determines it, whether it forms a closed space, whether it has invariants. Each trained model is one particular configuration, like one specific rectangle; we should study "rectangles" and find a unified definition, the way plane geometry is not the study of one particular figure. I also felt that explanations like feature attribution and counterfactuals were "unnecessary".

**Refined.** Once the weights, the inference mode and the context are fixed, the randomness comes from the sampling step. One forward pass gives a **deterministic** probability distribution (for example, over the next token), and only then do we sample. When generating a whole text, we sample at every token, and the distribution over the whole text is the product of these conditional distributions. So "the distribution itself is fixed" is right, but it holds per token; at temperature 0 (greedy decoding) the output is essentially fixed too. That means attribution and counterfactuals explain a chosen score (such as one class probability), so they are not pointless. Studying the structure of the distribution is still the right direction.

**Prior work.**
- Statistics of the predictive distribution: semantic entropy, computed over clusters of answers with the same meaning [[R39]](#r39). Comparing predicted probabilities with the frequencies of real outcomes: calibration [[R38]](#r38). These are two different things.
- Deep learning theory [[R33]](#r33) mainly studies the distribution of network outputs over random initialisations, not $p(y\mid x)$ of a trained model.
- Mechanistic "circuits" [[R40]](#r40).
- Cross-model empirical regularities: scaling laws [[R20]](#r20), convergence of representations [[R25]](#r25) (see item 9). These are empirical patterns or hypotheses, not theorems.

### 2. Networks are connection graphs: combinatorics plus algebra, standard graphs

**My intuition.** A network is a graph of nodes and edges. We should study it with combinatorics and algebra: find some "standard basic graphs", then study how features change with parameters.

**Refined.** Mathematics already has an object for this: the **quiver representation**. A quiver is a directed graph; a representation puts a vector space at each vertex and a linear map on each edge.
- Armenta and Jodoin show that a neural network can be viewed as a quiver representation with activation functions; this covers fully connected, convolutional, residual, batch-norm and pooling layers, and they give a model of how data maps into a moduli space [[R1]](#r1). From the abstract, this is mainly a new language and a set of constructions; I have not seen it yield new predictions about real models. Classical quiver theory handles linear maps only, so ReLU-type nonlinearity relies on the activation structure they add.
- **Gabriel's theorem.** For a finite connected quiver, consider finite-dimensional representations: there are finitely many isomorphism classes of indecomposable representations if and only if the underlying graph (forgetting directions) is a simply laced Dynkin diagram of type A, D or E [[R2]](#r2). The criterion holds over any field; many textbooks state it over an algebraically closed field for convenience (for example [Brion's lecture notes](https://www-fourier.univ-grenoble-alpes.fr/~mbrion/notes_quivers_rev.pdf), which say so explicitly). It says that the shape of the graph controls how complicated the representations are. Applying it to neural networks needs care: a chain of single neurons is type A, but as soon as two adjacent layers each have at least 2 neurons and are fully connected, the underlying graph has a cycle (for example a 4-cycle), so it is not a Dynkin diagram. So for real networks this is inspiration, not something to apply directly.
- Graph structure: You, Leskovec et al. draw networks as "relational graphs". In the architectures and budgets they tested, performance was associated with the clustering coefficient and average path length of the relational graph, with a "sweet spot" [[R3]](#r3). This is an empirical regularity, not a theorem.

### 3. The category-theory view

**My intuition.** Graphs plus algebra, one level up, is probably category theory.

**Refined.** Yes, in the linear case: a quiver generates a free category, and a (linear) representation of the quiver is a functor from that category to the category of vector spaces. Nonlinear layers cannot be encoded this way directly; they need extra structure.

**Prior work.**
- Fong, Spivak and Tuyéras: for one specific gradient-based learning rule, they construct a (symmetric monoidal) functor into a category of "learners", and backpropagation lives inside it [[R7]](#r7).
- Cruttwell et al.: lenses and parametrised maps (Para) give a unified description of gradient-based learning, including optimisers [[R8]](#r8).
- Gavranović et al.: they propose describing many architectures with the algebra of monads, and illustrate this with formal examples. This is a position paper: it proposes a research programme rather than proving one big theorem [[R9]](#r9).
- A survey for entry [[R10]](#r10).

**My own impression** (only what I took from these papers, not an assessment of the whole field): these works are good at unifying language and saying how things compose; I have not yet seen in them testable new predictions about trained models.

### 4. Classification is a map, not a bijection

**My intuition.** I viewed a classifier as a map from data space to labels. I first thought "bijection", and asked whether it is continuous, what the domain is, and whether each breed corresponds to one dimension.

**Refined.**
- **Not a bijection; a surjection whose fibres partition the input space.** Countless different dog images map to "dog", so it is not injective. The classifier splits image space by "what it is judged to be", and each piece is the preimage of a class. (This is the set-theoretic quotient $X/\!\sim$. In topology a "quotient map" must also be continuous, and the "take the most likely class" step is not, so I avoid the term "quotient map".) What is worth studying is the shape of those regions: connected or not, holes or not. Naitzat et al. track Betti numbers of **each class's point cloud** as it passes through the layers, not of the decision regions themselves; in their experiments topology is simplified layer by layer, faster with ReLU than with tanh [[R11]](#r11). This is an empirical observation.
- **Continuous?** The logits are continuous, so the probabilities after softmax are continuous. The hard label is locally constant wherever there is a strict winner, and jumps at ties. And continuous does not mean stable: adversarial examples show that tiny perturbations invisible to humans can change the class [[R12]](#r12) [[R13]](#r13).
- **What is the domain?** The manifold hypothesis: real data concentrate **near** a low-dimensional manifold (not exactly on it) [[R14]](#r14). Fefferman et al. study how to test this hypothesis; it does not guarantee that a model is reliable only near the manifold, and how it behaves away from it is a separate question.
- **One dimension per breed?** The direction is right but reality is subtler. Models learn features that can be combined (ears, fur, muzzle; this is only an illustration). In toy models, sparse features can be represented with more directions than dimensions, at the cost of interference between features: superposition [[R15]](#r15).

### 5. Scaling laws and "infinite dimension"

**My intuition.** With more parameters, are we approaching an infinite-dimensional object? Is that what scaling laws say?

**Refined.** That explanation does not hold. Under the standard NTK parameterisation, taking the width to infinity gives the neural tangent kernel limit, where the training dynamics are governed by a fixed kernel [[R16]](#r16). "Lazy training" can come from output scaling, not from width alone [[R17]](#r17); under a different parameterisation there are infinite-width limits that do learn features [[R18]](#r18). So "take the width to infinity" does not by itself explain why large models are strong. A more interesting explanation connects to my point in item 4 about the space the data live in: Sharma and Kaplan propose that if a model is essentially doing regression on a data manifold, then in the regime where data are plentiful and model size is the bottleneck, the loss falls with the parameter count $N$ with exponent about $\alpha \approx 4/d$ ($L\propto N^{-\alpha}$, $d$ the intrinsic dimension of the data manifold, for cross-entropy and mean-squared error) [[R19]](#r19). Also, scaling laws involve parameters, data and compute together, and these are not independent [[R20]](#r20).

### 6. Compute is a budget, not a speed

**My intuition.** I thought of compute as "computing faster": the abstract form stays the same, an integral is still an integral, you just accumulate faster or slower.

**Refined.** In scaling laws, compute means **total computation**, measured in total floating-point operations; for dense Transformer training it is roughly $C \approx 6ND$ ($N$ parameters, $D$ training tokens; this is an approximation, and attention, embeddings and so on cause deviations). Hardware speed affects how much **time** it takes (and what is feasible under time or memory limits). In the integral analogy, compute is closer to "how many pieces you can cut the interval into", which changes accuracy, not just speed. So the better abstraction treats compute as a **constraint**:

$$ \min_{N,D} L(N,D) \quad \text{s.t.} \quad 6ND \approx C $$

This is what Chinchilla studies: given a fixed compute budget, how should parameters and data be split? Their conclusion, in the range they fitted, is that both should grow in roughly equal proportion (every time the model doubles, the data should double, i.e. $N, D \propto \sqrt{C}$) [[R21]](#r21). Different estimation methods give slightly different exponents.

My "the abstract form does not change" is right at another level: full-batch gradient descent with step size going to 0 has the **gradient flow** limit $\dot\theta = -\nabla L(\theta)$, and full-batch gradient descent is its Euler discretisation. But real training departs from it: finite step sizes, minibatch noise and adaptive optimisers each need different equations. For example, gradient flow has conservation laws, and a finite learning rate can break them [[R41]](#r41). So "compute decides how far and how finely we follow the gradient flow" is only a starting point.

### 7. A model is $F:\Theta\times X\to Y$; parameter symmetries live inside the fibres

**My intuition.** A model is a "two-to-one" map: parameters and data go in together, output comes out.

**Refined and matched.** More precisely, $F$ is a map on a product space ("two-to-one" would describe the size of fibres, which is not what I meant). Write

$$ F : \Theta \times X \to Y, \qquad \Phi:\Theta \to Y^X,\ \ \Phi(\theta)=F(\theta,\cdot) $$

There are two readings, equivalent by currying:
- Fix the parameters $\theta$ to get one concrete model $f_\theta=\Phi(\theta)$: "one rectangle".
- Treat the parameters as the variable to get the realisation map $\Phi$. Its image (not the image of $F$, which lies in $Y$) is "the set of all rectangles", i.e. the set of functions this architecture can represent. Kileel et al. study it for polynomial activations: weights map to the coefficients of a polynomial, and the **Zariski closure** of the image in a finite-dimensional coefficient space is an irreducible algebraic variety, whose dimension measures expressive power [[R4]](#r4).
- **Fibres and orbits.** The fibres of $\Phi$ are all parameters giving the same function. Every orbit generated by the parameter symmetries (permutations, positive scaling for ReLU, sign flips for tanh, ...) lies inside one fibre. But a fibre can be bigger than one orbit: dead neurons, cancelling neurons, and the "hidden symmetries" of ReLU networks [[R56]](#r56). For some networks (for example the construction in [[R53]](#r53), or the parameter settings with "no hidden symmetries" in [[R56]](#r56)) the fibre equals one orbit. For parameter symmetry and training dynamics see [[R41]](#r41) [[R42]](#r42); for symmetry in the quiver formulation see [[R1]](#r1).
- Also: the map from parameters to functions is biased towards simple functions, which is one explanation of generalisation [[R65]](#r65).
- A "parametrised map $P\times X\to Y$" is exactly the Para construction in categorical deep learning [[R8]](#r8).

So the questions become: what shape is the image of $\Phi$? When is a fibre exactly one symmetry orbit, and when is it bigger? How does the data distribution decide where in the image training ends up?

### 8. Transformers: a weighted complete graph

**My intuition.** Transformer attention makes a weighted choice on a complete graph; it is essentially static.

**Refined.**
- For an input of fixed length, attention can be viewed as message passing on the complete graph of tokens, with edge weights computed from the input [[R22]](#r22). Overall $F$ is a fixed function; it looks "dynamic" only because the edge weights depend on the input. My "essentially static" is correct.
- But this is a **different graph**: nodes are tokens, not neurons, and their number changes with sentence length. So a Transformer has two layers of graph: the fixed neuron graph and the input-dependent token graph.
- **It is not choosing a discrete subgraph.** Without a mask, softmax weights are all positive, so no edge is truly deleted; each row sums to 1, so the attention matrix is a **row-stochastic matrix**, and all such matrices form a product of simplices (a convex polytope), and softmax only reaches its interior. A mask removes some edges (their weight is exactly 0), which amounts to choosing a face of this polytope. A particular attention head need not reach every point of it. "Choosing a subgraph" is only the discrete approximation.
- GPT-style models use a causal mask: the adjacency matrix is lower triangular, **including the diagonal**, i.e. each token also attends to itself. Remove the diagonal and what is left is strictly lower triangular, an acyclic complete directed acyclic graph; with the diagonal there are also self-loops.
- Multiple attention layers should not be read simply as "multiplying these row-stochastic matrices": value/output projections, residual connections, normalisation and MLPs sit in between. One interpretability method is attention rollout: average the heads, add the identity to each layer's attention matrix (to account for the residual; concretely $0.5A+0.5I$), then multiply across layers to estimate information flow between tokens [[R24]](#r24). This is a heuristic approximation, not an exact decomposition of the model's computation. The original architecture is [[R23]](#r23).

### 9. Process studies versus structure studies

**My intuition.** Generalisation and grokking are **process** questions, like analysis; "different models learn the same thing" is a **structure** question.

**Prior work.** These are results at different levels, so I list them separately:
- The generalisation puzzle: more parameters than data and still good performance on new data, even able to memorise random labels [[R36]](#r36). Generalisation is an evaluation quantity; how it changes during training is the "process".
- Grokking: on small algorithmic datasets, generalisation arrives suddenly long after training starts [[R34]](#r34); a mechanistic explanation on modular addition [[R35]](#r35).
- Singular learning theory: Watanabe studies the asymptotics of Bayesian posteriors in singular models, including free energy [[R5]](#r5); this is a "phase transition" in the Bayesian sense, not SGD dynamics. The local learning coefficient is a quantity that estimates "effective complexity" [[R6]](#r6); using it to track stages of training in particular Transformers is the empirical work of [[R37]](#r37).
- Structure (universality): different networks learn similar representations [[R43]](#r43) [[R44]](#r44); circuit universality is a motivation and a hypothesis [[R40]](#r40). On group-composition tasks, Chughtai et al. find that networks learn algorithms from the **same family**, based on representation theory, but the specific circuits and the order in which they develop are arbitrary; they summarise it as "mixed evidence for universality" [[R45]](#r45). Another work reverse-engineers an algorithm on $S_5$ and $S_6$ that decomposes group multiplication through subgroups (cosets), and notes that it differs from the algorithm Chughtai et al. claim to find [[R70]](#r70).

### 10. Architecture and initialisation are like initial conditions

**My intuition.** Architecture and initialisation do not matter much; they are like the initial value of a differential equation or the starting point of an optimisation problem. For the same underlying thing, the feature space is the same, and architecture and initialisation only decide the "efficiency of interpolation". Lie algebras could describe the effective data: it occupies a small region near the origin.

**Refined.** "Different models head to the same feature space" is very close to the Platonic Representation Hypothesis [[R25]](#r25), which is a hypothesis tested with representation-similarity measures, not a theorem. But architecture is not only an initial value: it decides which functions the model **can** represent (more like the form of the differential equation), and which solutions are easy to find (inductive bias). Convolutional networks have **translation equivariance** built in through weight sharing [[R63]](#r63) (translation invariance also needs pooling or a suitable readout). Cohen and Welling extend this to other groups [[R27]](#r27). When the target really is invariant, equivariant models have a provable strict generalisation benefit [[R66]](#r66). But "CNNs are always far more efficient than fully connected networks" is an empirical observation; I do not have a general theorem for it.

My Lie-algebra intuition needs to be split in two. There are two different objects:
- The **tangent space** of the data manifold at each point, which describes how the data vary locally.
- The **Lie algebra of the symmetry group $G$**, the tangent space of $G$ at the identity, which describes infinitesimal symmetries, i.e. directions along group orbits.

They coincide only along group orbits. Geometric deep learning describes data symmetries with groups and Lie groups, then builds them into the architecture [[R26]](#r26). "The effective data is a small region" matches the manifold hypothesis [[R14]](#r14).

### 11. Features depend on data plus task

**My intuition.** Cat-vs-dog and animal-vs-plant use the same dog data but give different outputs. Features are not fixed; they are chosen according to the task.

**Matched.** This is the **information bottleneck**: given a task $Y$ and a stochastic encoder $p(z\mid x)$ ($Y \to X \to Z$ is a Markov chain), trade off keeping information about $Y$ against compressing $X$ [[R30]](#r30) [[R31]](#r31):

$$ \min_{p(z\mid x)} \; I(X;Z) - \beta\, I(Z;Y) $$

The larger $\beta$ is, the more it wants to keep information about $Y$; only in the limit do we get a "minimal sufficient statistic" (keeping all the information about $Y$ while compressing as much as possible). Achille and Soatto connect "invariance to nuisance factors" with "minimality of the information in the representation" [[R64]](#r64).

In my words: the task decides **which quotient** of data space we take. My example: on the same input space, the fine labels are "dog, cat, rose" and the coarse labels are "animal, plant", and the coarse label is a function of the fine label: $y_{\text{coarse}}=h\circ y_{\text{fine}}$. So the partition induced by the coarse task is coarser than the one induced by the fine task. The partitions of a set form a lattice, and Shannon already studied it in 1953 as the "lattice of information" [[R72]](#r72). So the lattice itself is not my discovery. What I did not find is a version of it for **feature spaces of neural networks**; that part is my idea, not someone else's result. For probabilistic tasks the order has to be defined separately (for example by stochastic "coarsening").

**To be honest:** using the information bottleneck to explain deep learning is contested [[R32]](#r32); for deterministic networks the information-bottleneck functional is either infinite for almost all parameters or piecewise constant; it is partly resolved by stochastic networks, by adding a decision rule, or by switching to related cost functions [[R71]](#r71). In practice, some pretrained models learn very general features: one set of features plus a simple linear layer handles many tasks, which is the core lesson of representation learning [[R46]](#r46); but this is a statement about particular pretrained representations and tasks.

### 12. The full space is a feature space, but a trivial one

**My intuition.** The full space (all the pixels) is a feature space.

**Refined.** Yes: no information is lost, and any feature is a function of it. But it is usually not a **good** feature space: for many tasks the information is "hidden" and cannot be read out with simple tools such as a linear layer; the dimension is huge while the data fill only a small piece [[R14]](#r14). Whether something is linearly readable depends on the target and the data distribution. A linear probe is a diagnostic: if the probe succeeds, the information is accessible within that probe class; it is not a theorem that "pixels cannot be read out linearly" [[R47]](#r47). Just as any linear operator can be written as a matrix in the standard basis, but that is not necessarily its simplest form. What we want is a better "basis": low-dimensional, with visible symmetry, and with the task readable linearly. This is **close to** Problem 1, but calling it the same problem requires first fixing a cost for the feature map and a class of readout functions.

### 13. Is there a simplest network? How do representations compose?

**My intuition.** A neural network is to data what a matrix is to a linear operator. So: is there a simplest representation, and what is the composition of representations?

**Prior work.** "Simplest" has at least several different meanings here:
- **Subnetworks.** Large networks contain much smaller subnetworks which, **when reset to their original initial weights** and trained alone, reach the same performance: the lottery ticket hypothesis [[R28]](#r28). For large networks the reset has to go back to an early point in training instead [[R67]](#r67). This is "comparable performance", not a global minimum and not the same function.
- **Description length.** Hinton and van Camp used the description length of the weights to keep networks simple as early as 1993 [[R62]](#r62). Practical minimum description length (MDL) fixes a model class and a coding scheme first [[R49]](#r49) [[R68]](#r68); in that sense it is computable, though optimising it can be hard. **What is uncomputable** is the idealised Kolmogorov complexity [[R69]](#r69).
- **Sparse decomposition.** Sparse autoencoders decompose activations into sums of sparse features, a bit like looking for a "basis", but the dictionary can be overcomplete, the decomposition is approximate, and it need not be unique [[R48]](#r48).
- **The negative result on disentanglement:** [[R29]](#r29) says that in its setting extra assumptions are needed; group representation theory is one possible extra structure [[R58]](#r58).

## Open questions

1. **Problem 1** (above): given $(\mathcal{D}_X, K, G)$, a family of architectures and a complexity measure, is there a canonical simplest cross-architecture representative such that every network solving the task is it plus explicit redundancy? For a fixed architecture, the identifiability literature already has many results.
2. **Problem 1′:** how do network "representations" compose (serially, in parallel) and decompose? Irreducible with respect to which operations?
3. What shape is the image of the realisation map $\Phi:\Theta\to Y^X$? When is a fibre exactly one symmetry orbit, and when is it bigger? How does the data distribution decide where in the image training ends up?
4. Which properties of the row-stochastic polytope of attention decide what kinds of regularity a model can learn?
5. Can the partial order of tasks (defined with fine and coarse labels on the same input space) and the projections between feature spaces be written down rigorously, and what do we get for feature spaces of neural networks?
6. Can generalisation and grokking be stated precisely as processes in parameter space?
7. Whether, and under what conditions, do the intrinsic dimension and symmetry group of the data constrain the scaling exponent?

<a id="references"></a>

# 参考文献 / References

每条都有编号 [R*n*]、标签（tags），可以用浏览器搜索（Ctrl+F）编号、作者或标签。BibTeX 和 CSV 版本见下方。所有条目的作者、标题、年份、出处，都核对过 arXiv、Crossref 或出版方页面。R1–R49 是初稿里的，R50–R74 是审阅后补充的（主要和问题 1 有关：可辨识性、等变性与对称性、描述长度）。

*Each entry has an ID [R*n*] and tags; search the page (Ctrl+F) by ID, author or tag. BibTeX and CSV versions are linked below. For every entry, authors, title, year and venue were checked against arXiv, Crossref or the publisher's page. R1–R49 are from the first draft; R50–R74 were added after review (mostly related to Problem 1: identifiability, equivariance and symmetry, description length).*

- <a id="r1"></a>**[R1]** Marco Antonio Armenta, Pierre-Marc Jodoin (2021). *The Representation Theory of Neural Networks*. Mathematics 9(24), 3216. [link](https://arxiv.org/abs/2007.12213) · tags: `representation-theory` `quiver` `symmetry` `moduli`
- <a id="r2"></a>**[R2]** Peter Gabriel (1972). *Unzerlegbare Darstellungen I*. Manuscripta Mathematica 6, 71-103. [link](https://doi.org/10.1007/BF01298413) · tags: `representation-theory` `quiver` `ADE`
- <a id="r3"></a>**[R3]** Jiaxuan You, Jure Leskovec, Kaiming He, Saining Xie (2020). *Graph Structure of Neural Networks*. ICML 2020 (PMLR 119). [link](https://arxiv.org/abs/2007.06559) · tags: `graph-theory` `architecture` `structure`
- <a id="r4"></a>**[R4]** Joe Kileel, Matthew Trager, Joan Bruna (2019). *On the Expressive Power of Deep Polynomial Neural Networks*. NeurIPS 2019. [link](https://arxiv.org/abs/1905.12207) · tags: `algebraic-geometry` `function-space` `expressivity`
- <a id="r5"></a>**[R5]** Sumio Watanabe (2009). *Algebraic Geometry and Statistical Learning Theory*. Cambridge University Press. [link](https://doi.org/10.1017/CBO9780511800474) · tags: `singular-learning-theory` `algebraic-geometry` `generalization` `book`
- <a id="r6"></a>**[R6]** Edmund Lau, Zach Furman, George Wang, Daniel Murfet, Susan Wei (2025). *The Local Learning Coefficient: A Singularity-Aware Complexity Measure*. AISTATS 2025 (PMLR 258, 244-252; arXiv v1 title: Quantifying degeneracy in singular models via the learning coefficient). [link](https://arxiv.org/abs/2308.12108) · tags: `singular-learning-theory` `complexity`
- <a id="r7"></a>**[R7]** Brendan Fong, David I. Spivak, Rémy Tuyéras (2019). *Backprop as Functor: A compositional perspective on supervised learning*. LICS 2019. [link](https://arxiv.org/abs/1711.10455) · tags: `category-theory` `backprop` `compositionality`
- <a id="r8"></a>**[R8]** G. S. H. Cruttwell, Bruno Gavranović, Neil Ghani, Paul Wilson, Fabio Zanasi (2022). *Categorical Foundations of Gradient-Based Learning*. ESOP 2022, LNCS 13240, 1-28. [link](https://arxiv.org/abs/2103.01931) · tags: `category-theory` `para` `lenses` `optimizers`
- <a id="r9"></a>**[R9]** Bruno Gavranović, Paul Lessard, Andrew Dudzik, Tamara von Glehn, João G. M. Araújo, Petar Veličković (2024). *Position: Categorical Deep Learning is an Algebraic Theory of All Architectures*. ICML 2024 (PMLR 235). [link](https://arxiv.org/abs/2402.15332) · tags: `category-theory` `architecture` `monads`
- <a id="r10"></a>**[R10]** Dan Shiebler, Bruno Gavranović, Paul Wilson (2021). *Category Theory in Machine Learning*. arXiv:2106.07032 (survey). [link](https://arxiv.org/abs/2106.07032) · tags: `category-theory` `survey`
- <a id="r11"></a>**[R11]** Gregory Naitzat, Andrey Zhitnikov, Lek-Heng Lim (2020). *Topology of Deep Neural Networks*. Journal of Machine Learning Research 21(184). [link](https://arxiv.org/abs/2004.06093) · tags: `topology` `classification` `betti-numbers`
- <a id="r12"></a>**[R12]** Christian Szegedy, Wojciech Zaremba, Ilya Sutskever, Joan Bruna et al. (2014). *Intriguing properties of neural networks*. ICLR 2014. [link](https://arxiv.org/abs/1312.6199) · tags: `adversarial` `robustness`
- <a id="r13"></a>**[R13]** Ian J. Goodfellow, Jonathon Shlens, Christian Szegedy (2015). *Explaining and Harnessing Adversarial Examples*. ICLR 2015. [link](https://arxiv.org/abs/1412.6572) · tags: `adversarial` `robustness`
- <a id="r14"></a>**[R14]** Charles Fefferman, Sanjoy Mitter, Hariharan Narayanan (2016). *Testing the manifold hypothesis*. Journal of the American Mathematical Society 29(4), 983-1049. [link](https://doi.org/10.1090/jams/852) · tags: `manifold` `geometry` `data`
- <a id="r15"></a>**[R15]** Nelson Elhage, Tristan Hume, Catherine Olsson et al. (2022). *Toy Models of Superposition*. Transformer Circuits Thread / arXiv:2209.10652. [link](https://arxiv.org/abs/2209.10652) · tags: `superposition` `features` `interpretability`
- <a id="r16"></a>**[R16]** Arthur Jacot, Franck Gabriel, Clément Hongler (2018). *Neural Tangent Kernel: Convergence and Generalization in Neural Networks*. NeurIPS 2018. [link](https://arxiv.org/abs/1806.07572) · tags: `infinite-width` `ntk` `theory`
- <a id="r17"></a>**[R17]** Lenaic Chizat, Edouard Oyallon, Francis Bach (2019). *On Lazy Training in Differentiable Programming*. NeurIPS 2019. [link](https://arxiv.org/abs/1812.07956) · tags: `infinite-width` `gradient-flow` `lazy-training`
- <a id="r18"></a>**[R18]** Greg Yang, Edward J. Hu (2021). *Tensor Programs IV: Feature Learning in Infinite-Width Neural Networks*. ICML 2021 (PMLR 139; arXiv title: Feature Learning in Infinite-Width Neural Networks). [link](https://arxiv.org/abs/2011.14522) · tags: `infinite-width` `feature-learning` `theory`
- <a id="r19"></a>**[R19]** Utkarsh Sharma, Jared Kaplan (2022). *Scaling Laws from the Data Manifold Dimension*. Journal of Machine Learning Research 23(9), 1-34 (arXiv v1 title: A Neural Scaling Law from the Dimension of the Data Manifold). [link](https://arxiv.org/abs/2004.10802) · tags: `scaling` `manifold` `intrinsic-dimension`
- <a id="r20"></a>**[R20]** Jared Kaplan, Sam McCandlish, Tom Henighan, Tom B. Brown et al. (2020). *Scaling Laws for Neural Language Models*. arXiv:2001.08361. [link](https://arxiv.org/abs/2001.08361) · tags: `scaling` `compute`
- <a id="r21"></a>**[R21]** Jordan Hoffmann, Sebastian Borgeaud, Arthur Mensch, Elena Buchatskaya et al. (2022). *Training Compute-Optimal Large Language Models*. NeurIPS 2022 (proceedings title: An empirical analysis of compute-optimal large language model training). [link](https://arxiv.org/abs/2203.15556) · tags: `scaling` `compute` `optimization` `chinchilla`
- <a id="r22"></a>**[R22]** Chaitanya K. Joshi (2020). *Transformers are Graph Neural Networks*. The Gradient, 2020; expanded as arXiv:2506.22084 (2025). [link](https://thegradient.pub/transformers-are-graph-neural-networks/) · tags: `transformers` `graph` `attention`
- <a id="r23"></a>**[R23]** Ashish Vaswani, Noam Shazeer, Niki Parmar, Jakob Uszkoreit et al. (2017). *Attention Is All You Need*. NeurIPS 2017. [link](https://arxiv.org/abs/1706.03762) · tags: `transformers` `attention`
- <a id="r24"></a>**[R24]** Samira Abnar, Willem Zuidema (2020). *Quantifying Attention Flow in Transformers*. ACL 2020, 4190-4197 (attention rollout). [link](https://arxiv.org/abs/2005.00928) · tags: `transformers` `attention` `rollout`
- <a id="r25"></a>**[R25]** Minyoung Huh, Brian Cheung, Tongzhou Wang, Phillip Isola (2024). *Position: The Platonic Representation Hypothesis*. ICML 2024 (PMLR 235, 20617-20642). [link](https://arxiv.org/abs/2405.07987) · tags: `universality` `representations`
- <a id="r26"></a>**[R26]** Michael M. Bronstein, Joan Bruna, Taco Cohen, Petar Veličković (2021). *Geometric Deep Learning: Grids, Groups, Graphs, Geodesics, and Gauges*. arXiv:2104.13478. [link](https://arxiv.org/abs/2104.13478) · tags: `symmetry` `geometry` `lie-groups` `inductive-bias`
- <a id="r27"></a>**[R27]** Taco S. Cohen, Max Welling (2016). *Group Equivariant Convolutional Networks*. ICML 2016 (PMLR 48). [link](https://arxiv.org/abs/1602.07576) · tags: `symmetry` `equivariance` `inductive-bias`
- <a id="r28"></a>**[R28]** Jonathan Frankle, Michael Carbin (2019). *The Lottery Ticket Hypothesis: Finding Sparse, Trainable Neural Networks*. ICLR 2019. [link](https://arxiv.org/abs/1803.03635) · tags: `compression` `sparsity` `simplest-network`
- <a id="r29"></a>**[R29]** Francesco Locatello, Stefan Bauer, Mario Lucic, Gunnar Rätsch et al. (2019). *Challenging Common Assumptions in the Unsupervised Learning of Disentangled Representations*. ICML 2019 (PMLR 97). [link](https://arxiv.org/abs/1811.12359) · tags: `disentanglement` `impossibility` `features`
- <a id="r30"></a>**[R30]** Naftali Tishby, Fernando C. Pereira, William Bialek (2000). *The information bottleneck method*. arXiv:physics/0004057 (Allerton Conference 1999). [link](https://arxiv.org/abs/physics/0004057) · tags: `information-bottleneck` `features` `information-theory`
- <a id="r31"></a>**[R31]** Naftali Tishby, Noga Zaslavsky (2015). *Deep Learning and the Information Bottleneck Principle*. IEEE Information Theory Workshop (ITW) 2015. [link](https://arxiv.org/abs/1503.02406) · tags: `information-bottleneck` `features` `information-theory`
- <a id="r32"></a>**[R32]** Andrew M. Saxe, Yamini Bansal, Joel Dapello, Madhu Advani et al. (2019). *On the information bottleneck theory of deep learning*. Journal of Statistical Mechanics: Theory and Experiment 2019(12), 124020. [link](https://doi.org/10.1088/1742-5468/ab3985) · tags: `information-bottleneck` `critique`
- <a id="r33"></a>**[R33]** Daniel A. Roberts, Sho Yaida (2022). *The Principles of Deep Learning Theory: An Effective Theory Approach to Understanding Neural Networks*. Cambridge University Press (with contributions by Boris Hanin; arXiv lists Roberts, Yaida, Hanin). [link](https://doi.org/10.1017/9781009023405) · tags: `theory` `physics-style` `book`
- <a id="r34"></a>**[R34]** Alethea Power, Yuri Burda, Harri Edwards, Igor Babuschkin, Vedant Misra (2022). *Grokking: Generalization Beyond Overfitting on Small Algorithmic Datasets*. arXiv:2201.02177. [link](https://arxiv.org/abs/2201.02177) · tags: `grokking` `process` `generalization`
- <a id="r35"></a>**[R35]** Neel Nanda, Lawrence Chan, Tom Lieberum, Jess Smith, Jacob Steinhardt (2023). *Progress measures for grokking via mechanistic interpretability*. ICLR 2023. [link](https://arxiv.org/abs/2301.05217) · tags: `grokking` `interpretability` `circuits`
- <a id="r36"></a>**[R36]** Chiyuan Zhang, Samy Bengio, Moritz Hardt, Benjamin Recht et al. (2017). *Understanding deep learning requires rethinking generalization*. ICLR 2017. [link](https://arxiv.org/abs/1611.03530) · tags: `generalization` `process`
- <a id="r37"></a>**[R37]** Jesse Hoogland, George Wang, Matthew Farrugia-Roberts, Liam Carroll, Susan Wei, Daniel Murfet (2024). *Loss Landscape Degeneracy and Stagewise Development in Transformers*. Transactions on Machine Learning Research (accepted per arXiv v3 comment; v1 title: The Developmental Landscape of In-Context Learning). [link](https://arxiv.org/abs/2402.02364) · tags: `singular-learning-theory` `phase-transitions`
- <a id="r38"></a>**[R38]** Chuan Guo, Geoff Pleiss, Yu Sun, Kilian Q. Weinberger (2017). *On Calibration of Modern Neural Networks*. ICML 2017 (PMLR 70). [link](https://arxiv.org/abs/1706.04599) · tags: `calibration` `output-distribution`
- <a id="r39"></a>**[R39]** Sebastian Farquhar, Jannik Kossen, Lorenz Kuhn, Yarin Gal (2024). *Detecting hallucinations in large language models using semantic entropy*. Nature 630, 625-630. [link](https://doi.org/10.1038/s41586-024-07421-0) · tags: `uncertainty` `output-distribution` `semantic-entropy`
- <a id="r40"></a>**[R40]** Chris Olah, Nick Cammarata, Ludwig Schubert, Gabriel Goh et al. (2020). *Zoom In: An Introduction to Circuits*. Distill 5(3). [link](https://doi.org/10.23915/distill.00024.001) · tags: `circuits` `universality` `interpretability`
- <a id="r41"></a>**[R41]** Daniel Kunin, Javier Sagastuy-Brena, Surya Ganguli, Daniel L. K. Yamins et al. (2021). *Neural Mechanics: Symmetry and Broken Conservation Laws in Deep Learning Dynamics*. ICLR 2021. [link](https://arxiv.org/abs/2012.04728) · tags: `symmetry` `conservation-laws` `gradient-flow`
- <a id="r42"></a>**[R42]** Johanni Brea, Berfin Simsek, Bernd Illing, Wulfram Gerstner (2019). *Weight-space symmetry in deep networks gives rise to permutation saddles, connected by equal-loss valleys across the loss landscape*. arXiv:1907.02911. [link](https://arxiv.org/abs/1907.02911) · tags: `symmetry` `permutation` `loss-landscape`
- <a id="r43"></a>**[R43]** Simon Kornblith, Mohammad Norouzi, Honglak Lee, Geoffrey Hinton (2019). *Similarity of Neural Network Representations Revisited*. ICML 2019 (PMLR 97). [link](https://arxiv.org/abs/1905.00414) · tags: `universality` `representation-similarity`
- <a id="r44"></a>**[R44]** Yixuan Li, Jason Yosinski, Jeff Clune, Hod Lipson, John Hopcroft (2015). *Convergent Learning: Do different neural networks learn the same representations?*. FE@NIPS 2015 workshop (PMLR 44, 196-212); arXiv:1511.07543. [link](https://arxiv.org/abs/1511.07543) · tags: `universality` `representations`
- <a id="r45"></a>**[R45]** Bilal Chughtai, Lawrence Chan, Neel Nanda (2023). *A Toy Model of Universality: Reverse Engineering How Networks Learn Group Operations*. ICML 2023 (PMLR 202, 6243-6267). [link](https://arxiv.org/abs/2302.03025) · tags: `universality` `group-theory` `interpretability`
- <a id="r46"></a>**[R46]** Yoshua Bengio, Aaron Courville, Pascal Vincent (2013). *Representation Learning: A Review and New Perspectives*. IEEE TPAMI 35(8), 1798-1828. [link](https://arxiv.org/abs/1206.5538) · tags: `features` `representation-learning` `survey`
- <a id="r47"></a>**[R47]** Guillaume Alain, Yoshua Bengio (2016). *Understanding intermediate layers using linear classifier probes*. arXiv:1610.01644. [link](https://arxiv.org/abs/1610.01644) · tags: `features` `linear-readout` `probing`
- <a id="r48"></a>**[R48]** Robert Huben, Hoagy Cunningham, Logan Smith, Aidan Ewart, Lee Sharkey (2024). *Sparse Autoencoders Find Highly Interpretable Features in Language Models*. ICLR 2024 (arXiv order: Cunningham, Ewart, Riggs, Huben, Sharkey). [link](https://arxiv.org/abs/2309.08600) · tags: `sparse-autoencoders` `features` `interpretability`
- <a id="r49"></a>**[R49]** Jorma Rissanen (1978). *Modeling by shortest data description*. Automatica 14(5), 465-471. [link](https://doi.org/10.1016/0005-1098(78)90005-5) · tags: `mdl` `compression` `simplest-network`
- <a id="r50"></a>**[R50]** Héctor J. Sussmann (1992). *Uniqueness of the weights for minimal feedforward nets with a given input-output map*. Neural Networks 5(4), 589-593. [link](https://doi.org/10.1016/S0893-6080(05)80037-1) · tags: `identifiability` `symmetry` `canonical-form`
- <a id="r51"></a>**[R51]** Francesca Albertini, Eduardo D. Sontag (1993). *For neural networks, function determines form*. Neural Networks 6(7), 975-990. [link](https://doi.org/10.1016/S0893-6080(09)80007-5) · tags: `identifiability` `symmetry` `canonical-form`
- <a id="r52"></a>**[R52]** Charles Fefferman (1994). *Reconstructing a neural net from its output*. Revista Matem{\'a}tica Iberoamericana 10(3), 507-555. [link](https://doi.org/10.4171/RMI/160) · tags: `identifiability` `symmetry` `canonical-form`
- <a id="r53"></a>**[R53]** Mary Phuong, Christoph H. Lampert (2020). *Functional vs. parametric equivalence of ReLU networks*. ICLR 2020. [link](https://iclr.cc/virtual_2020/poster_Bylx-TNKvH.html) · tags: `identifiability` `relu` `symmetry` `canonical-form`
- <a id="r54"></a>**[R54]** Verner Vlačić, Helmut Bölcskei (2021). *Affine symmetries and neural network identifiability*. Advances in Mathematics 376, 107485. [link](https://arxiv.org/abs/2006.11727) · tags: `identifiability` `symmetry` `canonical-form`
- <a id="r55"></a>**[R55]** Pierre Stock, Rémi Gribonval (2022). *An Embedding of ReLU Networks and an Analysis of their Identifiability*. Constructive Approximation 57, 853-899. [link](https://arxiv.org/abs/2107.09370) · tags: `identifiability` `relu` `symmetry`
- <a id="r56"></a>**[R56]** J. Elisenda Grigsby, Kathryn Lindsey, David Rolnick (2023). *Hidden Symmetries of ReLU Networks*. ICML 2023 (PMLR 202, 11734-11760). [link](https://arxiv.org/abs/2306.06179) · tags: `identifiability` `relu` `symmetry` `fibres`
- <a id="r57"></a>**[R57]** Berfin Şimşek, François Ged, Arthur Jacot et al. (2021). *Geometry of the Loss Landscape in Overparameterized Neural Networks: Symmetries and Invariances*. ICML 2021 (PMLR 139, 9722-9732). [link](https://arxiv.org/abs/2105.12221) · tags: `symmetry` `loss-landscape` `overparameterization`
- <a id="r58"></a>**[R58]** Irina Higgins, David Amos, David Pfau et al. (2018). *Towards a Definition of Disentangled Representations*. arXiv:1812.02230. [link](https://arxiv.org/abs/1812.02230) · tags: `disentanglement` `symmetry` `group-theory`
- <a id="r59"></a>**[R59]** Benjamin Bloem-Reddy, Yee Whye Teh (2020). *Probabilistic Symmetries and Invariant Neural Networks*. Journal of Machine Learning Research 21(90), 1-61. [link](https://arxiv.org/abs/1901.06082) · tags: `symmetry` `invariance` `probability`
- <a id="r60"></a>**[R60]** Risi Kondor, Shubhendu Trivedi (2018). *On the Generalization of Equivariance and Convolution in Neural Networks to the Action of Compact Groups*. ICML 2018 (PMLR 80, 2747-2755). [link](https://arxiv.org/abs/1802.03690) · tags: `symmetry` `equivariance` `group-theory`
- <a id="r61"></a>**[R61]** Taco S. Cohen, Mario Geiger, Maurice Weiler (2019). *A General Theory of Equivariant CNNs on Homogeneous Spaces*. NeurIPS 2019. [link](https://arxiv.org/abs/1811.02017) · tags: `symmetry` `equivariance` `group-theory`
- <a id="r62"></a>**[R62]** Geoffrey E. Hinton, Drew van Camp (1993). *Keeping the neural networks simple by minimizing the description length of the weights*. COLT 1993, 5-13. [link](https://doi.org/10.1145/168304.168306) · tags: `mdl` `compression` `simplest-network`
- <a id="r63"></a>**[R63]** Yann LeCun, Léon Bottou, Yoshua Bengio, Patrick Haffner (1998). *Gradient-based learning applied to document recognition*. Proceedings of the IEEE 86(11), 2278-2324. [link](https://doi.org/10.1109/5.726791) · tags: `cnn` `equivariance` `inductive-bias`
- <a id="r64"></a>**[R64]** Alessandro Achille, Stefano Soatto (2018). *Emergence of Invariance and Disentanglement in Deep Representations*. Journal of Machine Learning Research 19(50), 1-34. [link](https://arxiv.org/abs/1706.01350) · tags: `invariance` `minimal-sufficient` `information-bottleneck` `features`
- <a id="r65"></a>**[R65]** Guillermo Valle-Pérez, Chico Q. Camargo, Ard A. Louis (2019). *Deep learning generalizes because the parameter-function map is biased towards simple functions*. ICLR 2019. [link](https://arxiv.org/abs/1805.08522) · tags: `parameter-function-map` `simplicity-bias` `generalization`
- <a id="r66"></a>**[R66]** Bryn Elesedy, Sheheryar Zaidi (2021). *Provably Strict Generalisation Benefit for Equivariant Models*. ICML 2021 (PMLR 139, 2959-2969). [link](https://arxiv.org/abs/2102.10333) · tags: `equivariance` `generalization` `symmetry`
- <a id="r67"></a>**[R67]** Jonathan Frankle, Gintare Karolina Dziugaite, Daniel M. Roy, Michael Carbin (2020). *Linear Mode Connectivity and the Lottery Ticket Hypothesis*. ICML 2020 (PMLR 119, 3259-3269). [link](https://arxiv.org/abs/1912.05671) · tags: `compression` `sparsity` `simplest-network`
- <a id="r68"></a>**[R68]** Peter D. Grünwald (2007). *The Minimum Description Length Principle*. MIT Press. [link](https://doi.org/10.7551/mitpress/4643.001.0001) · tags: `mdl` `compression` `book`
- <a id="r69"></a>**[R69]** A. N. Kolmogorov (1968). *Three approaches to the quantitative definition of information*. International Journal of Computer Mathematics 2(1-4), 157-168. [link](https://doi.org/10.1080/00207166808803030) · tags: `kolmogorov-complexity` `compression`
- <a id="r70"></a>**[R70]** Dashiell Stander, Qinan Yu, Honglu Fan, Stella Biderman (2023). *Grokking Group Multiplication with Cosets*. arXiv:2312.06581. [link](https://arxiv.org/abs/2312.06581) · tags: `grokking` `universality` `group-theory` `interpretability`
- <a id="r71"></a>**[R71]** Rana Ali Amjad, Bernhard C. Geiger (2020). *Learning Representations for Neural Network-Based Classification Using the Information Bottleneck Principle*. IEEE TPAMI 42(9), 2225-2239. [link](https://arxiv.org/abs/1802.09766) · tags: `information-bottleneck` `critique` `features`
- <a id="r72"></a>**[R72]** Claude E. Shannon (1953). *The lattice theory of information*. Transactions of the IRE Professional Group on Information Theory 1(1), 105-107. [link](https://doi.org/10.1109/TIT.1953.1188572) · tags: `information-theory` `lattice` `partitions`
- <a id="r73"></a>**[R73]** Rahim Entezari, Hanie Sedghi, Olga Saukh, Behnam Neyshabur (2021). *The Role of Permutation Invariance in Linear Mode Connectivity of Neural Networks*. arXiv:2110.06296. [link](https://arxiv.org/abs/2110.06296) · tags: `symmetry` `permutation` `loss-landscape`
- <a id="r74"></a>**[R74]** Samuel K. Ainsworth, Jonathan Hayase, Siddhartha Srinivasa (2022). *Git Re-Basin: Merging Models modulo Permutation Symmetries*. arXiv:2209.04836. [link](https://arxiv.org/abs/2209.04836) · tags: `symmetry` `permutation` `model-merging`

**文件 / Files:** [BibTeX](/uploads/nn-interpretability-references.bib) · [CSV](/uploads/nn-interpretability-references.csv)
