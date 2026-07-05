/* Seed deck: 100 ML interview questions with answers.
   Answer formatting: **bold**, *italic*, `code`, $inline$ / $$display$$ maths,
   "- " bullets, [why]/[pro]/[con] tags. */

const SEED = [
  // ============ GENERAL ML CONCEPTS ============
  {
    id: "gen1", cat: "gen", idx: 1,
    q: "What is the difference between supervised, unsupervised, and reinforcement learning? Provide examples.",
    a: `The three differ in **what signal the model learns from**.

**Supervised learning** learns from labelled examples: each input comes paired with the correct output, and the model learns the mapping from one to the other. *Example:* predicting house price from features, or classifying an email as spam given a training set already marked spam or not.

**Unsupervised learning** has no labels. The model is given only inputs and must find structure in them on its own. *Example:* clustering customers into segments, or reducing dimensionality with PCA.

**Reinforcement learning** has no fixed dataset at all. An agent acts in an environment, receives a reward signal, and learns a policy that maximises reward over time. The signal is *evaluative* (how good was that action) rather than *instructive* (what the right action was). *Example:* a game-playing agent, or a robot learning to walk.

[why] The distinction that matters in an interview: supervised needs labelled targets, unsupervised finds patterns without them, and reinforcement learns from trial-and-error feedback rather than a static labelled set.`
  },
  {
    id: "gen2", cat: "gen", idx: 2,
    q: "How would you explain overfitting and underfitting to a non-technical audience?",
    a: `Use the analogy of **a student preparing for an exam**.

**Overfitting** is the student who memorises every past paper word for word. They score perfectly on those exact questions but fail the real exam, because they learned the specific answers rather than the underlying ideas. The model has learned the training data's noise and quirks, so it does great on data it has seen and poorly on anything new.

**Underfitting** is the student who barely studied. They do badly on the practice papers *and* the real exam, because they never learned enough to answer anything well. The model is too simple to capture the real pattern, so it does poorly everywhere.

[why] The goal sits between the two: learn the general pattern well enough to handle new cases, without memorising the training set. In technical terms that is the **bias–variance trade-off** — underfitting is high bias, overfitting is high variance.`
  },
  {
    id: "gen3", cat: "gen", idx: 3,
    q: "What is the purpose of a train/test split, and how do you ensure it is representative?",
    a: `The purpose is to **estimate how the model performs on data it has never seen**.

If you evaluate on the same data you trained on, the score is optimistic — the model has already seen the answers. Holding out a test set gives an honest estimate of *generalisation*, which is the only thing that matters in production.

To keep the split representative:
- **Shuffle before splitting**, so the test set is not an unusual slice (e.g. all the newest records).
- **Stratify** on the target for classification, so class proportions match in both sets — essential when classes are imbalanced.
- **Respect structure in the data.** For time series, split by time (train on the past, test on the future) rather than randomly, or you leak future information. For grouped data (e.g. multiple rows per user), keep a group entirely in one split so the model can't memorise a user and be tested on them.

[why] A test set only estimates real-world performance if it *looks like* the real-world data the model will face. Break that, and the score lies to you.`
  },
  {
    id: "gen4", cat: "gen", idx: 4,
    q: "Describe the difference between feature scaling and normalization. When are they required?",
    a: `Both put features on a comparable scale, but they do it differently.

**Standardisation (scaling)** rescales a feature to zero mean and unit variance:
$$x' = \\frac{x - \\mu}{\\sigma}$$
It does not bound the range, and it handles outliers more gracefully than min–max.

**Normalisation (min–max)** rescales a feature into a fixed range, usually $[0,1]$:
$$x' = \\frac{x - x_{\\min}}{x_{\\max} - x_{\\min}}$$
It bounds the range but is sensitive to outliers, since a single extreme value stretches the scale.

**When they are required:**
- Distance-based methods (k-NN, k-means) and anything using dot products (SVMs) — because a large-scale feature would otherwise dominate the distance.
- Gradient descent (linear/logistic regression, neural nets) — scaling makes the loss surface more even, so training converges faster.

**When they are not needed:** tree-based models (decision trees, random forests, gradient boosting), because splits depend on order within a feature, not on cross-feature scale.

[why] The rule of thumb: scale whenever the algorithm compares features by magnitude or distance; skip it for trees.`
  },
  {
    id: "gen5", cat: "gen", idx: 5,
    q: "How do you decide when to use a linear vs. non-linear model?",
    a: `The decision rests on **the shape of the relationship and your constraints**, and the honest answer is to let evidence decide rather than guess.

Reach for a **linear model** when the relationship between features and target is roughly linear, when you have limited data (simple models overfit less), or when interpretability matters — a linear model's coefficients tell a clear story. It is also the right *baseline*: always start here so you know what a simple model achieves before adding complexity.

Reach for a **non-linear model** (trees, boosting, neural nets) when the relationship has interactions and curvature a line cannot capture, when you have enough data to support the extra capacity, and when raw predictive accuracy matters more than a transparent explanation.

[why] In practice you rarely decide up front. You fit a linear baseline, then a non-linear model, and compare on a validation set. If the non-linear model does not beat the baseline by enough to justify its cost and opacity, the baseline wins. Match the model's complexity to the problem's complexity and the data you actually have.`
  },
  {
    id: "gen6", cat: "gen", idx: 6,
    q: "What are the main assumptions of linear regression?",
    a: `Linear regression rests on a handful of assumptions, and each one, if broken, distorts the model in a specific way.

- **Linearity.** The target is a linear function of the features. If the true relationship curves, the model is biased.
- **Independence of errors.** Residuals are not correlated with each other. Violated by time-series data, where consecutive errors track each other.
- **Homoscedasticity.** The errors have constant variance across the range of predictions. If variance grows with the prediction (a funnel shape in the residual plot), standard errors become unreliable.
- **Normality of errors.** Residuals are approximately normally distributed. This matters mainly for confidence intervals and significance tests, less for the point predictions themselves.
- **No severe multicollinearity.** Features are not highly correlated with each other. When they are, coefficients become unstable and hard to interpret, even if predictions stay fine.

[why] These assumptions are why linear regression is so interpretable — but interpreting the coefficients only makes sense when the assumptions roughly hold. Always check the residual plot.`
  },
  {
    id: "gen7", cat: "gen", idx: 7,
    q: "How does logistic regression work, and why is it considered a classification algorithm?",
    a: `Logistic regression predicts a **probability**, then thresholds it into a class.

It starts like linear regression, forming a weighted sum of the features, $z = \\mathbf{w}^\\top \\mathbf{x} + b$. But a raw sum can be any real number, which is meaningless as a probability. So it passes $z$ through the **sigmoid** function, which squashes it into $[0,1]$:
$$\\sigma(z) = \\frac{1}{1 + e^{-z}}$$
The output is read as $P(y = 1 \\mid \\mathbf{x})$. To make a decision, you threshold — typically predict class 1 if the probability exceeds $0.5$.

It is trained by minimising **log loss** (cross-entropy), not squared error, because log loss is convex for this model and penalises confident wrong predictions sharply.

[why] It is called *regression* because it linearly models the log-odds of the outcome:
$$\\log\\frac{P(y=1)}{P(y=0)} = \\mathbf{w}^\\top \\mathbf{x} + b$$
But it is *used* for classification because its output is a class probability that you threshold into a label.`
  },
  {
    id: "gen8", cat: "gen", idx: 8,
    q: "Explain the purpose of activation functions in neural networks. Compare ReLU, Sigmoid, and Tanh.",
    a: `Activation functions **introduce non-linearity**, which is what lets a network learn complex patterns.

Without them, stacking layers is pointless: a composition of linear maps is still just one linear map, so a deep network would collapse into a single linear model no matter how many layers it had. A non-linear activation between layers breaks that collapse, so the network can approximate curved, intricate functions.

**ReLU** — $f(x) = \\max(0, x)$.
[pro] Cheap to compute, and it does not saturate for positive inputs, so gradients flow well and training is fast. The default choice for hidden layers.
[con] "Dying ReLU": neurons stuck at negative inputs output zero forever and stop learning.

**Sigmoid** — $\\sigma(x) = \\frac{1}{1+e^{-x}}$, output in $(0,1)$.
[pro] Natural for output probabilities in binary classification.
[con] Saturates at both ends, where gradients vanish, so it is a poor choice for hidden layers in deep networks. Output is not zero-centred.

**Tanh** — output in $(-1,1)$.
[pro] Zero-centred, which helps optimisation compared to sigmoid.
[con] Still saturates at the extremes, so it shares sigmoid's vanishing-gradient problem in deep nets.

[why] The practical takeaway: ReLU (or a variant) for hidden layers, sigmoid for a binary output, tanh occasionally where zero-centred outputs help.`
  },
  {
    id: "gen9", cat: "gen", idx: 9,
    q: "What is an embedding, and where would you use it in a machine learning problem?",
    a: `An **embedding** is a dense, low-dimensional vector that represents something discrete, learned so that similar items land close together in the vector space.

Consider the alternative. A vocabulary of 50,000 words as one-hot vectors gives 50,000-dimensional vectors that are mostly zeros and carry no notion of similarity — "king" and "queen" are as far apart as "king" and "banana". An embedding instead maps each word to, say, a 300-dimensional dense vector, *learned from data*, where related words sit near each other and even directions carry meaning.

**Where you use them:**
- **Words / text** — word2vec, GloVe, or the token embeddings inside transformers.
- **Categorical features** with many levels (user IDs, product IDs) — far better than one-hot when cardinality is high.
- **Recommender systems** — users and items are embedded in a shared space, and closeness predicts preference.

[why] Two wins at once: they compress high-cardinality categoricals into a manageable size, and they *encode similarity*, giving the model a meaningful geometry to work with instead of arbitrary indices.`
  },
  {
    id: "gen10", cat: "gen", idx: 10,
    q: "What is a softmax function, and how is it used in multi-class classification?",
    a: `Softmax turns a vector of raw scores into a **probability distribution over classes**.

Given raw model outputs (logits) $z_1, \\dots, z_K$ for $K$ classes, softmax computes:
$$\\text{softmax}(z_i) = \\frac{e^{z_i}}{\\sum_{j=1}^{K} e^{z_j}}$$

Two properties make it exactly what multi-class classification needs. First, exponentiating makes every value positive. Second, dividing by the sum makes them add to 1. So the outputs are non-negative and sum to one — a valid probability distribution. The largest logit gets the largest probability, and the exponential exaggerates gaps, pushing the distribution toward the top class.

In a classifier, softmax is the **final layer**: the network produces $K$ logits, softmax converts them to class probabilities, and training minimises cross-entropy against the true class.

[why] It is the multi-class generalisation of the sigmoid. Sigmoid gives one probability for two classes; softmax gives a full distribution across $K$ classes, coupling them so that raising one lowers the others.`
  },
  {
    id: "gen11", cat: "gen", idx: 11,
    q: "Why is cross-validation important in machine learning? What types of cross-validation do you know?",
    a: `Cross-validation gives a **more reliable estimate of generalisation** than a single train/test split.

A single split has a problem: the score depends on *which* rows happened to land in the test set. An unlucky split gives a misleading number. Cross-validation averages over several splits, so the estimate is more stable and uses the data more efficiently — every row serves as test data exactly once.

**k-fold.** Split the data into $k$ folds. Train on $k-1$, test on the held-out fold, rotate through all $k$, and average. Common choice $k=5$ or $10$.

**Stratified k-fold.** Same, but each fold preserves the class balance. Essential for imbalanced classification.

**Leave-one-out (LOOCV).** $k$ equals the number of samples — each point is its own test fold. Nearly unbiased but expensive, and used mainly for very small datasets.

**Time-series CV.** Always train on past, test on future, expanding the window forward. Random folds would leak future information into the past.

[why] Its main use is trustworthy **model selection and hyperparameter tuning** — comparing choices on a stable estimate rather than the noise of one arbitrary split.`
  },
  {
    id: "gen12", cat: "gen", idx: 12,
    q: "Explain the difference between model-based and memory-based learning.",
    a: `The difference is **whether the algorithm builds a compact model or keeps the data itself**.

**Model-based learning** fits parameters to the training data, then discards the data and keeps only the model. Prediction uses those learned parameters. Linear regression, neural nets, and logistic regression are all model-based — training is heavy, but the result is a small model that predicts quickly.

**Memory-based (instance-based) learning** stores the training examples and defers all work to prediction time. To predict, it compares the new input against the stored examples. k-NN is the classic case: it keeps every training point and, at query time, finds the nearest neighbours and votes.

The trade-off is where the cost lands:
[pro] Model-based: fast prediction, small memory footprint, generalises smoothly.
[con] Model-based: training can be expensive, and a wrong model form biases every prediction.
[pro] Memory-based: no training phase, adapts instantly to new data, makes no assumption about the function's shape.
[con] Memory-based: slow, memory-hungry predictions, and it degrades in high dimensions where "nearest" loses meaning.

[why] Model-based moves the work to training; memory-based moves it to prediction. Which you want depends on where you can afford the cost.`
  },
  {
    id: "gen13", cat: "gen", idx: 13,
    q: "How does k-nearest neighbors (k-NN) work, and when would you use it?",
    a: `k-NN predicts by **looking at the closest examples in the training set**.

To classify a new point, it measures the distance (usually Euclidean) to every training point, takes the $k$ nearest, and votes: the majority class among those neighbours becomes the prediction. For regression, it averages the neighbours' values instead. There is no training beyond storing the data — all the work happens at query time.

The choice of $k$ is the key knob. A small $k$ (e.g. 1) is sensitive to noise and overfits; a large $k$ smooths predictions but can blur real boundaries. You tune it with cross-validation.

**When to use it:**
[pro] A strong, simple baseline; makes no assumption about the shape of the decision boundary; naturally handles multi-class.
[con] Slow at prediction on large datasets (it compares against everything); needs feature scaling, since raw magnitudes distort distance; and it suffers badly from the curse of dimensionality, where "nearest" becomes meaningless.

[why] Best on small-to-medium, low-dimensional, well-scaled data — or as a quick baseline before reaching for something heavier.`
  },
  {
    id: "gen14", cat: "gen", idx: 14,
    q: "What is the purpose of the learning rate in optimization algorithms?",
    a: `The learning rate controls **how big a step the optimiser takes** each time it updates the parameters.

Gradient descent updates parameters by moving against the gradient:
$$\\theta \\leftarrow \\theta - \\eta \\, \\nabla_\\theta L$$
The learning rate $\\eta$ scales that step. It is the single most important hyperparameter in training, because it sets the pace of learning.

Getting it wrong fails in two opposite ways:
- **Too high** — the steps overshoot the minimum, the loss bounces around or diverges to infinity, and training never settles.
- **Too low** — the steps are tiny, training is painfully slow, and it can stall in a poor spot before reaching a good solution.

[why] The practical answer is not a fixed number but a *schedule*: start moderate and decay over time, so you move fast early and settle precisely later. Adaptive optimisers like Adam adjust an effective rate per parameter, which is why they are a common default — they reduce how much hand-tuning the learning rate needs.`
  },
  {
    id: "gen15", cat: "gen", idx: 15,
    q: "What is gradient descent, and how does stochastic gradient descent differ?",
    a: `Gradient descent is the **iterative method for minimising a loss** by stepping downhill.

The loss is a surface over the parameters. The gradient points in the direction of steepest *increase*, so stepping in the opposite direction reduces the loss:
$$\\theta \\leftarrow \\theta - \\eta \\, \\nabla_\\theta L(\\theta)$$
Repeat until the loss stops improving.

The variants differ in **how much data each step uses to estimate the gradient**:

- **Batch gradient descent** uses the *entire* dataset for every update. The gradient is exact and the path is smooth, but each step is expensive, and it is infeasible when the data does not fit in memory.
- **Stochastic gradient descent (SGD)** uses *one* random example per update. Steps are cheap and frequent, so it starts improving immediately, but the gradient is noisy, so the path jitters toward the minimum.
- **Mini-batch** uses a small batch (e.g. 32–256), the standard compromise: efficient, hardware-friendly, and reasonably stable. In practice "SGD" usually means mini-batch.

[why] The noise in SGD is not purely a cost — it can help the optimiser escape shallow local minima and saddle points that trap smooth batch descent.`
  },
  {
    id: "gen16", cat: "gen", idx: 16,
    q: "Explain the difference between offline and online learning. When would you use each approach?",
    a: `The difference is **whether the model learns from a fixed dataset or from a continuous stream**.

**Offline (batch) learning** trains on a complete, static dataset all at once. The model is then frozen and deployed. To incorporate new data, you retrain from scratch on the updated set. This is the standard setup: stable, reproducible, and easy to validate.

**Online learning** updates the model incrementally as each new example (or small batch) arrives, without retraining from scratch. The model adapts continuously to the latest data.

**When to use each:**
- **Offline** suits most problems: when data arrives in bulk, when the underlying pattern is stable, and when you want a controlled, testable training process before release.
- **Online** suits streaming settings where data never stops and the pattern *drifts* — think real-time bidding, fraud, or news recommendations where yesterday's model is already stale. It is also the answer when the dataset is too large to fit in memory at once.

[con] Online learning is powerful but riskier: a burst of bad or adversarial data can degrade the live model immediately, so it needs careful monitoring and guardrails.

[why] Choose by asking two questions — does the pattern change quickly, and does data arrive continuously? Two yeses point to online; otherwise offline is simpler and safer.`
  },
  {
    id: "gen17", cat: "gen", idx: 17,
    q: "How does feature engineering impact model performance? Can you give an example?",
    a: `Feature engineering is **transforming raw data into inputs that expose the signal**, and it often moves performance more than the choice of model.

The reason is that a model can only learn from what the features make visible. If the useful pattern is buried in the raw form, even a powerful model struggles; if a good feature surfaces it directly, even a simple model succeeds.

*Example:* predicting whether a customer will churn, with a raw column of "account creation date". As a raw timestamp it is nearly useless. Engineer it into "account age in days", and now it is a clean, monotonic signal the model can use. Go further — combine it with activity to make "logins per week over the last month" — and you have captured *recent engagement*, which is far more predictive of churn than either raw field alone.

Other common transforms: extracting day-of-week and hour from timestamps, binning continuous values, creating ratios and interactions, and aggregating transaction histories into per-customer summaries.

[why] Models optimise over the feature space you give them. Feature engineering *is* the act of shaping that space so the signal is reachable — which is why it is often the highest-leverage work in an applied ML project.`
  },
  {
    id: "gen18", cat: "gen", idx: 18,
    q: "What are categorical embeddings, and why are they useful?",
    a: `Categorical embeddings represent the **levels of a categorical feature as learned dense vectors** instead of one-hot codes.

Take a "city" feature with 10,000 levels. One-hot encoding gives each city a 10,000-long vector that is all zeros but one — huge, sparse, and treating every city as equally unrelated to every other. A categorical embedding instead maps each city to a small dense vector (say length 50), *learned during training*, so cities with similar effects on the target end up with similar vectors.

Why this helps:
[pro] **Dimensionality.** It collapses a huge sparse space into a compact dense one, which is essential for high-cardinality features (user IDs, product IDs, postcodes).
[pro] **Similarity.** It learns relationships between levels — one-hot cannot, since every level is orthogonal to every other. Two cities that behave alike become neighbours in the embedding space.
[pro] **Shared statistical strength.** Similar levels inform each other, which helps rare levels borrow signal from common ones.

[con] They need enough data per level to learn well, and they add parameters to train.

[why] They are the same idea as word embeddings, applied to any categorical feature — and they are why neural nets handle high-cardinality categoricals far better than one-hot encoding does.`
  },
  {
    id: "gen19", cat: "gen", idx: 19,
    q: "Describe the purpose of early stopping in neural network training.",
    a: `Early stopping is a **regularisation technique that halts training before the model overfits**.

As a network trains, training loss keeps falling. Validation loss, however, follows a U-shape: it falls while the model is learning real patterns, bottoms out, then rises as the model starts memorising the training set's noise. Early stopping watches the validation loss and stops when it stops improving.

Mechanically: after each epoch, evaluate validation loss; if it has not improved for a set number of epochs (the *patience*), stop training and restore the weights from the best epoch.

[pro] It prevents overfitting without you having to guess the right number of epochs in advance.
[pro] It saves computation by not training longer than useful.
[con] It needs a held-out validation set, and the patience value needs a sensible choice — too small and you stop on noise, too large and you waste effort past the optimum.

[why] It is one of the cheapest and most effective forms of regularisation: instead of constraining the model's size or weights, it simply stops at the point of best generalisation, caught in the act by the validation curve.`
  },
  {
    id: "gen20", cat: "gen", idx: 20,
    q: "What are some common pitfalls in data preprocessing, and how do you avoid them?",
    a: `Most preprocessing pitfalls share one root cause: **letting information leak or distributions shift between training and reality**.

- **Data leakage.** Fitting any transform on the *whole* dataset before splitting — a scaler, imputer, or encoder — lets test-set statistics bleed into training, inflating the score. *Avoid:* fit preprocessing on the training set only, then apply those fitted parameters to validation and test. In practice, wrap it in a pipeline so this happens automatically inside each CV fold.
- **Target leakage.** Including a feature that encodes the target or would not be known at prediction time (e.g. "date account was closed" when predicting closure). *Avoid:* for every feature, ask whether it would be available *before* the outcome occurs.
- **Improper handling of missing values.** Dropping rows blindly can bias the data; imputing with the mean can distort distributions. *Avoid:* understand *why* data is missing, and consider adding a "was-missing" indicator.
- **Ignoring outliers or scale.** Skipping scaling for distance-based models, or letting extreme values dominate. *Avoid:* inspect distributions first.
- **Category mismatch.** Test data containing categories unseen in training. *Avoid:* decide a strategy for unknown levels up front.

[why] The single most damaging and most common of these is leakage, because it produces a great validation score that collapses in production. The defence is disciplined: split first, fit preprocessing on train only, and always ask what would truly be known at prediction time.`
  },

  // ============ MATHEMATICS & THEORY ============
  {
    id: "math1", cat: "math", idx: 1,
    q: "What is the difference between generative and discriminative models?",
    a: `The difference is **what probability each one models**.

A **discriminative model** learns the boundary between classes directly: it models $P(y \\mid x)$, the probability of a label given the input. It asks only "given these features, which class?" *Examples:* logistic regression, SVMs, most neural network classifiers.

A **generative model** learns how the data itself is produced: it models the joint distribution $P(x, y)$, usually via $P(x \\mid y)$ and $P(y)$. From that it can generate new samples, and it can classify by applying Bayes' theorem to recover $P(y \\mid x)$. *Examples:* naive Bayes, Gaussian mixture models, VAEs, GANs.

The trade-off:
[pro] Discriminative models usually classify *more accurately*, because they spend all their capacity on the boundary that actually matters.
[pro] Generative models can *create* new data, handle missing features, and often work better with little labelled data.
[con] Generative models make stronger assumptions about how the data is distributed, which hurt when those assumptions are wrong.

[why] A clean way to remember it: discriminative models draw the line between classes; generative models learn to paint each class, then decide by asking which one your point looks like it came from.`
  },
  {
    id: "math2", cat: "math", idx: 2,
    q: "Explain the central limit theorem and its significance in machine learning.",
    a: `The **central limit theorem (CLT)** says that the sum (or average) of many independent random variables tends toward a normal distribution, *regardless of the original distribution's shape*.

Formally, if $X_1, \\dots, X_n$ are independent and identically distributed with mean $\\mu$ and finite variance $\\sigma^2$, then as $n$ grows, the sample mean $\\bar{X}$ satisfies:
$$\\bar{X} \\approx \\mathcal{N}\\!\\left(\\mu, \\frac{\\sigma^2}{n}\\right)$$
The remarkable part is the "regardless": the underlying $X_i$ can be skewed, uniform, or lumpy, yet their average is approximately normal once $n$ is large enough.

**Significance in ML:**
- It underpins **confidence intervals and hypothesis tests**, including the statistics behind A/B testing — the reason a difference in mean conversion is approximately normal.
- It justifies why **the normal distribution appears everywhere**, from error assumptions in linear regression to noise models.
- It explains why **averaging reduces variance** by a factor of $n$ — the foundation of ensemble methods and why more data gives more stable estimates.

[why] The practical value: whenever you average many samples, you can reason about the result with the normal distribution's well-understood machinery, even without knowing the shape of what you started from.`
  },
  {
    id: "math3", cat: "math", idx: 3,
    q: "How does principal component analysis (PCA) reduce dimensionality? Provide the underlying math.",
    a: `PCA finds **new axes that capture the most variance**, then keeps only the top few.

The idea: the data may live in high dimensions but its variation concentrates along a few directions. PCA finds those directions (the principal components), ordered by how much variance they explain, and projects the data onto the first $k$ of them.

**The math, step by step:**

First, centre the data by subtracting the mean of each feature, giving centred matrix $X$.

Second, form the covariance matrix, which captures how features vary together:
$$\\Sigma = \\frac{1}{n-1} X^\\top X$$

Third, find its eigenvectors and eigenvalues:
$$\\Sigma v_i = \\lambda_i v_i$$
Each eigenvector $v_i$ is a principal component — a direction in feature space. Its eigenvalue $\\lambda_i$ is the variance of the data along that direction.

Fourth, sort the eigenvectors by eigenvalue, largest first, and keep the top $k$. Stack them as columns of a matrix $W$.

Fifth, project the data onto those $k$ directions:
$$X_{\\text{reduced}} = X W$$
The result has $k$ dimensions instead of the original number, while retaining as much variance as possible.

[why] Choosing $k$: keep enough components to retain a target fraction of total variance, $\\frac{\\sum_{i=1}^{k} \\lambda_i}{\\sum_j \\lambda_j}$ — commonly 90–95%. The eigenvalues tell you exactly how much you keep.`
  },
  {
    id: "math4", cat: "math", idx: 4,
    q: "What is the difference between convex and non-convex optimization problems?",
    a: `The difference is **whether every local minimum is guaranteed to be the global minimum**.

A function is **convex** if a straight line between any two points on its graph lies on or above the graph — think of a single smooth bowl. Formally, for all $x_1, x_2$ and $t \\in [0,1]$:
$$f(t x_1 + (1-t) x_2) \\le t f(x_1) + (1-t) f(x_2)$$
The crucial consequence: a convex function has **one minimum**, so any local minimum you find is the global one. Optimisation is reliable — gradient descent converges to the best solution.

A **non-convex** function has a landscape of hills, valleys, and saddle points. It can have *many* local minima, and gradient descent may settle into a poor one depending on where it started.

**In ML:**
- Convex problems include linear regression, logistic regression, and SVMs — which is why they train reliably to the optimum.
- Non-convex problems include essentially all **neural networks**, whose loss surfaces are riddled with local minima and saddle points.

[why] This is why deep learning depends on careful initialisation, momentum, adaptive optimisers, and multiple runs — you cannot assume the point you converge to is the best one. In practice, good-enough local minima in large networks tend to generalise well, which is why it works despite the lack of guarantees.`
  },
  {
    id: "math5", cat: "math", idx: 5,
    q: "Explain Lagrange multipliers and their role in constrained optimization.",
    a: `Lagrange multipliers are a method for **optimising a function subject to a constraint**.

The setup: minimise (or maximise) $f(x)$ subject to a constraint $g(x) = 0$. You cannot just set the gradient of $f$ to zero, because the unconstrained optimum may violate the constraint. Lagrange multipliers fold the constraint into the objective.

The key geometric insight: at the constrained optimum, the gradient of $f$ must be *parallel* to the gradient of $g$. If it were not, you could still move along the constraint surface to improve $f$. Parallel gradients mean one is a scalar multiple of the other:
$$\\nabla f = \\lambda \\, \\nabla g$$
The scalar $\\lambda$ is the **Lagrange multiplier**.

This is captured by the **Lagrangian**:
$$\\mathcal{L}(x, \\lambda) = f(x) - \\lambda \\, g(x)$$
Setting its partial derivatives to zero recovers both the parallel-gradient condition ($\\partial \\mathcal{L} / \\partial x = 0$) and the constraint itself ($\\partial \\mathcal{L} / \\partial \\lambda = 0$). Solving that system gives the constrained optimum.

**Role in ML:**
- Deriving **SVMs**, where maximising the margin is a constrained optimisation solved through its Lagrangian dual.
- Any problem with an explicit constraint, such as maximising entropy subject to known moments.

[why] The multiplier $\\lambda$ also has meaning: it measures how much the optimal value would change if the constraint were loosened — the "shadow price" of the constraint.`
  },
  {
    id: "math6", cat: "math", idx: 6,
    q: "What is the role of eigenvalues and eigenvectors in PCA?",
    a: `In PCA, **eigenvectors are the principal component directions, and eigenvalues are the variance along them**.

Start from the covariance matrix $\\Sigma$ of the centred data. An eigenvector $v$ and eigenvalue $\\lambda$ satisfy:
$$\\Sigma v = \\lambda v$$
This means applying $\\Sigma$ to $v$ only stretches it, without rotating it — $v$ is a special, stable direction of the data's spread.

Reading each part:
- The **eigenvector** $v$ points along a direction of the data. These directions are the principal components, and because $\\Sigma$ is symmetric, they are mutually orthogonal — a clean new set of axes.
- The **eigenvalue** $\\lambda$ is the *variance* of the data projected onto that eigenvector. A large $\\lambda$ means the data spreads a lot in that direction; a small $\\lambda$ means it barely varies there.

So PCA ranks the eigenvectors by their eigenvalues and keeps the top few: the directions of greatest variance, which retain the most information. Directions with tiny eigenvalues carry little variation and can be dropped with minimal loss.

[why] The eigenvalues do double duty. They order the components *and* quantify exactly how much variance each keeps, so the fraction $\\lambda_i / \\sum_j \\lambda_j$ tells you precisely how much information a component preserves — which is how you decide how many to keep.`
  },
  {
    id: "math7", cat: "math", idx: 7,
    q: "How would you explain Bayes' theorem to someone without a math background?",
    a: `Bayes' theorem is a rule for **updating a belief when you get new evidence**.

Start with the plain-language version: your new belief depends on two things — how likely you thought it was *before* the evidence, and how well the evidence fits that belief compared with the alternatives.

Use a **medical test** to make it concrete. A disease affects 1 in 1,000 people. A test is 99% accurate. You test positive — should you panic? Intuition says yes, but Bayes says no, and here is why. Out of 1,000 people, 1 truly has the disease (and tests positive), but of the 999 healthy people, 1% — about 10 people — also test positive by error. So among the 11 people who test positive, only 1 actually has the disease. Your real chance is about 1 in 11, under 10%, not 99%.

The lesson is that the **rare prior** (only 1 in 1,000 has it) heavily outweighs the impressive-sounding accuracy. Evidence updates your belief, but it does not erase how unlikely the thing was to begin with.

Formally:
$$P(A \\mid B) = \\frac{P(B \\mid A) \\, P(A)}{P(B)}$$
where $P(A)$ is the prior belief, $P(B \\mid A)$ is how well the evidence fits, and $P(A \\mid B)$ is the updated belief.

[why] The one idea to carry away: a positive result on a test for something rare is far less alarming than it sounds, because the base rate dominates. Bayes' theorem is how you combine the two correctly.`
  },
  {
    id: "math8", cat: "math", idx: 8,
    q: "What are Markov chains, and where are they used in machine learning?",
    a: `A **Markov chain** is a model of a system that moves between states, where the next state depends only on the current one — not on the full history.

That is the **Markov property**: the future is independent of the past given the present. Formally:
$$P(X_{t+1} \\mid X_t, X_{t-1}, \\dots, X_0) = P(X_{t+1} \\mid X_t)$$
The system is defined by its states and a matrix of **transition probabilities** — the chance of moving from each state to each other state.

*Concrete example:* weather modelled as "sunny" or "rainy", where tomorrow's weather depends only on today's, via fixed probabilities. Knowing last week adds nothing once you know today.

**Uses in ML:**
- **Markov Decision Processes**, the foundation of reinforcement learning — a Markov chain plus actions and rewards.
- **Hidden Markov Models** for sequences like speech and part-of-speech tagging, where the state is hidden and only observations are seen.
- **MCMC (Markov Chain Monte Carlo)** for sampling from complex distributions in Bayesian inference.
- **PageRank**, which models a random web surfer as a Markov chain over pages.

[why] The Markov assumption is a powerful simplification: by declaring the present a sufficient summary of the past, it makes otherwise intractable sequence problems solvable. Its usefulness depends on that assumption being a reasonable approximation.`
  },
  {
    id: "math9", cat: "math", idx: 9,
    q: "What is KL divergence, and why is it important in machine learning models like VAEs?",
    a: `**Kullback–Leibler divergence** measures how much one probability distribution differs from another.

For distributions $P$ and $Q$, it is:
$$D_{KL}(P \\parallel Q) = \\sum_i P(i) \\log \\frac{P(i)}{Q(i)}$$
Read it as: the expected extra "surprise" from using $Q$ to describe data that truly comes from $P$. It is zero when the distributions are identical and grows as they diverge.

Two properties matter. It is always non-negative, and it is **asymmetric**: $D_{KL}(P \\parallel Q) \\neq D_{KL}(Q \\parallel P)$. So it is not a true distance — the order matters, and swapping it changes what the model prioritises.

**Why it matters in VAEs:**
A variational autoencoder learns a latent representation, and it wants that latent space to be smooth and well-organised so you can sample from it. Its loss has two parts: a *reconstruction* term (does the output match the input?) and a *KL term*. The KL term measures how far the encoder's learned latent distribution is from a chosen prior, usually a standard normal $\\mathcal{N}(0, I)$. Minimising it *pulls the latent distribution toward that clean prior*, which keeps the space continuous and sampleable rather than fragmented.

[why] More broadly, KL divergence is the backbone of much of ML: cross-entropy loss is equivalent to minimising a KL divergence between the true and predicted label distributions. Whenever a model "matches a distribution", KL is usually the ruler being used.`
  },
  {
    id: "math10", cat: "math", idx: 10,
    q: "Explain the concept of entropy in information theory.",
    a: `**Entropy** measures the average uncertainty, or surprise, in a random variable.

The intuition is about information content. A rare event carries more information than a common one — being told "it snowed in the desert" is more informative than "the sun rose". Entropy averages this surprise across all possible outcomes.

For a discrete variable with outcome probabilities $p_i$:
$$H(X) = -\\sum_i p_i \\log p_i$$
The $-\\log p_i$ is the "surprise" of outcome $i$ (rare outcomes, small $p_i$, give large surprise), and entropy is the probability-weighted average of that surprise.

Two anchoring cases make it concrete. A fair coin has maximum entropy for two outcomes — you genuinely cannot predict it, so uncertainty is highest. A two-headed coin has zero entropy — the result is certain, so there is no surprise and no information in the outcome. Entropy peaks when outcomes are equally likely and falls to zero when one outcome is certain.

**In ML:**
- **Decision trees** split on the feature that most reduces entropy — that is *information gain*.
- **Cross-entropy loss** measures the gap between predicted and true label distributions, the standard classification loss.
- It underlies **KL divergence** and mutual information.

[why] Entropy is the unit that connects probability to information: it quantifies "how much you don't know", which is exactly what a learning algorithm tries to reduce.`
  },
  {
    id: "math11", cat: "math", idx: 11,
    q: "What are the advantages of using stochastic gradient descent over batch gradient descent?",
    a: `SGD's advantages come from **using one example (or a small batch) per update instead of the whole dataset**.

- **Speed and scalability.** Batch gradient descent must process every example before taking a single step. SGD updates after each example, so it starts improving immediately and scales to datasets far too large to fit in memory. This is the decisive advantage for large-scale ML.
- **Frequent updates.** Many small steps per pass over the data mean faster early progress than one large, expensive step.
- **Escaping poor minima and saddle points.** The gradient from a single example is *noisy*. That noise jitters the path, which can knock the optimiser out of shallow local minima and off saddle points where smooth batch descent would stall. On the non-convex loss surfaces of neural nets, this noise is genuinely helpful.

[con] The cost of the noise is a jittery path that does not settle cleanly at the exact minimum — it hovers around it. This is usually addressed with a **decaying learning rate** (large steps early, small steps late) and **mini-batches**, which average out some noise while keeping most of the efficiency.

[why] The trade-off is smoothness versus speed: batch descent takes an exact but expensive step, SGD takes a noisy but cheap one. For large, non-convex problems, cheap-and-noisy wins — which is why mini-batch SGD is the workhorse of deep learning.`
  },
  {
    id: "math12", cat: "math", idx: 12,
    q: "What is the difference between a loss function and a cost function?",
    a: `The two are closely related, and the distinction is one of **scope — a single example versus the whole dataset**.

A **loss function** measures the error on a *single* training example: how wrong the prediction is for one data point. For instance, the squared error $(\\hat{y} - y)^2$ for one prediction.

A **cost function** aggregates the loss over the *entire* training set, usually as the average — it is the quantity the optimiser actually minimises. For mean squared error:
$$J(\\theta) = \\frac{1}{n} \\sum_{i=1}^{n} L(\\hat{y}_i, y_i)$$
where $L$ is the per-example loss and $J$ is the cost.

So the relationship is simple: the cost is the average (or sum) of the loss across all examples. Training minimises the *cost*, because that reflects performance over the whole dataset, not one point.

[why] In practice the two terms are often used interchangeably, and being caught up on the distinction is not the point. What matters is the concept: you define an error for individual predictions, then aggregate it into a single number that training drives down. Sometimes "objective function" is used as the umbrella term for the thing being optimised, which may also include regularisation added on top of the cost.`
  },
  {
    id: "math13", cat: "math", idx: 13,
    q: "Can you explain the math behind support vector machines (SVMs)?",
    a: `An SVM finds the **decision boundary that separates classes with the widest possible margin**.

Start with the goal. Many lines can separate two classes, but the SVM picks the one that leaves the largest gap to the nearest points of either class. A wide margin generalises better, because it is the most robust boundary.

The boundary is a hyperplane $\\mathbf{w}^\\top \\mathbf{x} + b = 0$. For labels $y_i \\in \\{-1, +1\\}$, we want every point correctly classified with room to spare:
$$y_i(\\mathbf{w}^\\top \\mathbf{x}_i + b) \\ge 1$$
The margin width works out to $\\frac{2}{\\|\\mathbf{w}\\|}$, so maximising the margin means **minimising** $\\|\\mathbf{w}\\|$. The optimisation is:
$$\\min_{\\mathbf{w}, b} \\ \\tfrac{1}{2}\\|\\mathbf{w}\\|^2 \\quad \\text{subject to} \\quad y_i(\\mathbf{w}^\\top \\mathbf{x}_i + b) \\ge 1$$
This is a convex constrained problem, solved via Lagrange multipliers. Its solution depends only on the points lying on the margin — the **support vectors** — which is where the name comes from.

Two extensions make it practical:
- **Soft margin.** Real data is not perfectly separable, so a slack term allows some violations, controlled by a parameter $C$ that trades margin width against misclassification.
- **The kernel trick.** For non-linear boundaries, a kernel computes dot products in a higher-dimensional space *without* explicitly mapping there, letting the SVM draw non-linear boundaries efficiently. The RBF kernel is the common choice.

[why] The elegant core: only the hardest points near the boundary (the support vectors) determine the solution, which makes the SVM both robust and memory-efficient.`
  },
  {
    id: "math14", cat: "math", idx: 14,
    q: "What is the curse of dimensionality, and how can it be mitigated?",
    a: `The **curse of dimensionality** is the set of problems that arise when data has very many features: space becomes so vast that data grows hopelessly sparse.

The core issue is that volume explodes with dimensions. To cover a 1D unit line at 10% resolution needs 10 points; a 2D square needs 100; a 10-dimensional cube needs $10^{10}$. So a fixed dataset that densely fills a low-dimensional space becomes vanishingly sparse in high dimensions — every point is isolated.

This breaks things that rely on locality and distance:
- **Distances lose meaning.** In high dimensions, the nearest and farthest points become almost equidistant, so "nearest neighbour" stops being informative — crippling k-NN and clustering.
- **Overfitting worsens.** More features mean more ways to fit noise, and you need exponentially more data to generalise.
- **Computation grows** with every added dimension.

**How to mitigate it:**
- **Dimensionality reduction** — PCA, or autoencoders, to project onto the few directions that carry real signal.
- **Feature selection** — keep only informative features, drop the rest.
- **Regularisation** — L1/L2 to constrain the model despite many features (L1 also zeroes out useless ones).
- **More data**, where feasible — the direct antidote to sparsity.
- **Domain-driven feature engineering** to build a few strong features rather than many weak ones.

[why] The unifying idea: high-dimensional data is mostly empty space, so the cure is to work in a lower-dimensional space that keeps the signal and discards the emptiness.`
  },
  {
    id: "math15", cat: "math", idx: 15,
    q: "How does the Jacobian matrix help in backpropagation?",
    a: `The **Jacobian** organises all the partial derivatives between one layer's outputs and its inputs, which is exactly what backpropagation needs to pass gradients backward.

Backpropagation is the chain rule applied through a network. To update the weights, you need the gradient of the loss with respect to every parameter, and you get it by propagating derivatives backward layer by layer. Each layer is a function mapping an input vector to an output vector, and the **Jacobian** of that function is the matrix of all partial derivatives of each output with respect to each input:
$$J_{ij} = \\frac{\\partial f_i}{\\partial x_j}$$

The chain rule for vector-valued functions is a product of Jacobians. To get the gradient of the loss with respect to an early layer, you multiply the Jacobians of all the layers in between. So backpropagation is, at heart, a sequence of Jacobian multiplications carrying the gradient from the loss back to each parameter.

In practice, frameworks never build the full Jacobian explicitly — it would be enormous. Instead they compute **Jacobian–vector products**: they multiply the gradient vector through each layer's Jacobian without materialising the matrix. This is the efficient heart of reverse-mode automatic differentiation.

[why] The Jacobian is the local linear description of how a layer transforms its input. Backpropagation chains these local descriptions together, which is why understanding the Jacobian explains both how gradients flow and why phenomena like vanishing gradients happen — they are what occurs when these products shrink toward zero across many layers.`
  },
  {
    id: "math16", cat: "math", idx: 16,
    q: "Explain how L1 and L2 regularization penalize model complexity differently.",
    a: `Both add a penalty on the size of the weights to discourage overfitting, but they shape the weights **differently — L1 drives some to exactly zero, L2 shrinks all of them smoothly**.

Regularisation adds a term to the loss that grows with the weights, so the model is pushed to keep them small unless the data strongly justifies otherwise.

**L1 (Lasso)** penalises the sum of absolute values:
$$L_1 = \\lambda \\sum_i |w_i|$$
Its penalty has a constant gradient regardless of weight size, so it pushes weights all the way to *exactly zero*. This makes L1 produce **sparse** models — it performs feature selection, switching off irrelevant features entirely.

**L2 (Ridge)** penalises the sum of squares:
$$L_2 = \\lambda \\sum_i w_i^2$$
Its penalty gradient is proportional to the weight, so it shrinks large weights hard and small weights gently, pushing them *toward* zero but never all the way. It spreads weight across correlated features rather than picking one.

[pro] L1: built-in feature selection; interpretable, sparse models; good when you suspect many features are useless.
[pro] L2: handles correlated features gracefully; smooth, stable solutions; usually better raw predictive performance when most features matter.
[con] L1 can behave erratically with correlated features (arbitrarily picking one); L2 keeps every feature, so it does not simplify the model.

[why] The geometric reason L1 zeroes weights: its constraint region is a diamond with sharp corners on the axes, and the optimum tends to land on a corner (where some weights are zero). L2's region is a smooth circle with no corners, so it shrinks without eliminating. *Elastic Net* combines both to get sparsity and stability together.`
  },
  {
    id: "math17", cat: "math", idx: 17,
    q: "What is the difference between a prior and a posterior in Bayesian inference?",
    a: `They are your belief about a quantity **before and after seeing the data**.

The **prior**, $P(\\theta)$, is what you believe about the parameter $\\theta$ *before* observing any data. It encodes existing knowledge or assumptions — for example, that a coin is probably fair, or that an effect size is likely small.

The **posterior**, $P(\\theta \\mid \\text{data})$, is your updated belief *after* observing the data. It combines the prior with the evidence.

Bayes' theorem is the machinery that turns one into the other:
$$P(\\theta \\mid \\text{data}) = \\frac{P(\\text{data} \\mid \\theta) \\, P(\\theta)}{P(\\text{data})}$$
In words: **posterior $\\propto$ likelihood $\\times$ prior**. The *likelihood* $P(\\text{data} \\mid \\theta)$ says how well each parameter value explains the observed data; multiplying it by the prior and renormalising gives the posterior.

The relationship between them reveals the character of Bayesian inference. With little data, the prior dominates the posterior. As data accumulates, the likelihood dominates and the posterior converges toward what the data says, washing out the prior. So beliefs update smoothly from assumption toward evidence as information arrives.

[why] This is the whole engine of Bayesian methods: start with a prior, observe data, obtain a posterior — and that posterior becomes the prior for the next round of evidence. It is a principled, iterative way to learn under uncertainty.`
  },
  {
    id: "math18", cat: "math", idx: 18,
    q: "What is Monte Carlo sampling, and where is it used in machine learning?",
    a: `**Monte Carlo sampling** estimates a quantity by taking many random samples and averaging, rather than computing it exactly.

The idea applies whenever a quantity is defined by an integral or expectation that is too hard to compute directly. Instead of solving it analytically, you draw many random samples from the relevant distribution and average the results — the average converges to the true value as samples increase.

*Classic illustration:* estimate $\\pi$ by throwing random darts at a square containing a quarter-circle. The fraction landing inside the circle approaches $\\pi/4$. No calculus needed — just random samples and counting.

Formally, to estimate an expectation $\\mathbb{E}[f(X)]$, draw samples $x_1, \\dots, x_n$ and average:
$$\\mathbb{E}[f(X)] \\approx \\frac{1}{n} \\sum_{i=1}^{n} f(x_i)$$
The error shrinks at a rate of $1/\\sqrt{n}$, independent of the number of dimensions — which is why Monte Carlo shines in high dimensions where grid methods fail.

**Uses in ML:**
- **Bayesian inference** — MCMC samples from posteriors that have no closed form.
- **Reinforcement learning** — Monte Carlo methods estimate value functions by averaging returns over sampled episodes.
- **VAEs and probabilistic models** — sampling to estimate expectations in the loss.
- **Uncertainty estimation** — Monte Carlo dropout runs a network many times with dropout on to approximate predictive uncertainty.

[why] The core value: when exact computation is intractable, randomness plus averaging gives an unbiased estimate, and its accuracy does not degrade with dimensionality the way deterministic methods do.`
  },
  {
    id: "math19", cat: "math", idx: 19,
    q: "How does a Gaussian mixture model (GMM) work?",
    a: `A **Gaussian mixture model** represents data as coming from a blend of several Gaussian distributions, each describing one cluster.

The motivation: a single Gaussian is one symmetric blob, too rigid for data that forms several groups. A GMM assumes the data is generated by $K$ Gaussians mixed together, each with its own mean, covariance, and *mixing weight* (how much of the data it accounts for). The overall density is a weighted sum:
$$p(x) = \\sum_{k=1}^{K} \\pi_k \\, \\mathcal{N}(x \\mid \\mu_k, \\Sigma_k)$$
where $\\pi_k$ are the mixing weights summing to 1.

It is fit with the **Expectation–Maximisation (EM)** algorithm, which alternates two steps because the cluster assignments and the Gaussian parameters depend on each other:
- **E-step.** Given the current Gaussians, compute the probability that each point belongs to each cluster — a *soft* assignment (responsibilities).
- **M-step.** Given those soft assignments, update each Gaussian's mean, covariance, and weight to best fit the points assigned to it.

Repeat until the parameters stop changing. Each iteration is guaranteed not to decrease the likelihood.

The defining feature versus k-means is **soft assignment**: a point is not forced into one cluster but given a probability of belonging to each. This handles overlapping clusters and clusters of different shapes and sizes, since each Gaussian has its own covariance.

[con] You must choose $K$ in advance, EM can converge to a local optimum (so initialisation matters), and it assumes clusters are roughly Gaussian.

[why] Think of it as a soft, probabilistic generalisation of k-means: k-means gives hard assignments and spherical clusters, while a GMM gives probabilities and flexible elliptical clusters, learned through EM.`
  },
  {
    id: "math20", cat: "math", idx: 20,
    q: "What are the mathematical foundations of reinforcement learning (Markov decision processes)?",
    a: `Reinforcement learning is built on the **Markov Decision Process (MDP)**, the formal description of an agent making sequential decisions.

An MDP is defined by five pieces:
- **States** $S$ — the situations the agent can be in.
- **Actions** $A$ — the choices available in each state.
- **Transition probabilities** $P(s' \\mid s, a)$ — the chance of landing in state $s'$ after taking action $a$ in state $s$.
- **Rewards** $R(s, a)$ — the immediate feedback for an action.
- **Discount factor** $\\gamma \\in [0,1]$ — how much future rewards count relative to immediate ones.

It rests on the **Markov property**: the next state and reward depend only on the current state and action, not the full history. This is what makes the problem tractable.

The agent's goal is a **policy** $\\pi(a \\mid s)$ that maximises expected cumulative discounted reward, the *return*:
$$G_t = \\sum_{k=0}^{\\infty} \\gamma^k R_{t+k}$$

Two value functions quantify how good things are under a policy. The state value $V^\\pi(s)$ is the expected return from state $s$; the action value $Q^\\pi(s,a)$ is the expected return from taking action $a$ in state $s$. Both satisfy the **Bellman equation**, which expresses value recursively as immediate reward plus discounted future value:
$$V^\\pi(s) = \\sum_a \\pi(a\\mid s) \\sum_{s'} P(s'\\mid s,a)\\big[R(s,a) + \\gamma V^\\pi(s')\\big]$$

[why] The Bellman equation is the mathematical heart of RL. It breaks the long-term goal into "reward now plus value of where you land next", and nearly every RL algorithm — value iteration, Q-learning, policy gradients — is a way of solving or approximating it.`
  },

  // ============ ALGORITHMS & MODELS ============
  {
    id: "algo1", cat: "algo", idx: 1,
    q: "How does a decision tree decide splits at each node?",
    a: `A decision tree chooses, at each node, **the split that best separates the data by the target**.

It works greedily. At every node it considers each feature and each possible threshold, scores how well that split divides the data, and picks the best one. Then it repeats on each resulting branch, growing the tree downward.

"Best" is measured by an **impurity** criterion — how mixed the classes are in a node. A good split produces child nodes that are *purer* (more dominated by one class) than the parent.

For classification, the two common measures are:
- **Gini impurity:** $\\text{Gini} = 1 - \\sum_i p_i^2$, the chance of misclassifying a random point if labelled by the node's class distribution.
- **Entropy:** $H = -\\sum_i p_i \\log p_i$, the uncertainty in the node. The reduction in entropy from a split is the *information gain*.

The tree picks the split that most reduces impurity, weighted by the size of the child nodes. For regression, it instead minimises variance (or MSE) within the children.

[why] This greedy, one-node-at-a-time process is why trees are easy to interpret but prone to overfitting — grown fully, they carve the training data into pure leaves that memorise noise. That is why they need pruning, depth limits, or ensembling.`
  },
  {
    id: "algo2", cat: "algo", idx: 2,
    q: "What is information gain, and how is it calculated in decision trees?",
    a: `**Information gain** measures how much a split *reduces uncertainty* about the target. A tree picks the split with the highest information gain.

The building block is **entropy**, the uncertainty in a node:
$$H(S) = -\\sum_i p_i \\log_2 p_i$$
where $p_i$ is the proportion of class $i$. A pure node (all one class) has entropy 0; a perfectly mixed node has maximum entropy.

Information gain is the entropy *before* the split minus the weighted entropy *after*:
$$IG = H(S) - \\sum_{v} \\frac{|S_v|}{|S|} H(S_v)$$
Here the split divides parent set $S$ into subsets $S_v$, and each child's entropy is weighted by its share of the data. The subtraction gives the drop in uncertainty the split achieves.

*Worked intuition:* if a parent node is a 50/50 mix (entropy 1 bit) and a feature splits it into two perfectly pure children (entropy 0 each), the information gain is $1 - 0 = 1$ bit — the split resolved all the uncertainty. A useless split that leaves both children 50/50 gains 0.

[why] The tree evaluates every candidate split this way and greedily takes the largest gain. One caveat: raw information gain favours features with many distinct values (which can split into tiny pure groups), so variants like *gain ratio* normalise for that.`
  },
  {
    id: "algo3", cat: "algo", idx: 3,
    q: "How do random forests reduce overfitting compared to individual decision trees?",
    a: `A random forest reduces overfitting by **averaging many decorrelated trees**, so their individual errors cancel out.

A single deep tree overfits: it memorises the training data and has high variance, meaning small changes in the data produce very different trees. A random forest fights this with two sources of randomness that make the trees *different from each other*, then averages them.

- **Bagging (bootstrap aggregating).** Each tree trains on a different random sample of the data, drawn with replacement. So each tree sees a slightly different dataset and makes different errors.
- **Feature randomness.** At each split, a tree considers only a random subset of features, not all of them. This stops every tree from keying on the same one or two strong features, further decorrelating them.

Averaging is the key. If you average many models whose errors are independent, the errors partly cancel while the true signal reinforces, so variance drops sharply. The individual trees stay high-variance, but the *ensemble* is far more stable.

[pro] Strong accuracy with little tuning; resistant to overfitting; gives feature-importance estimates; handles mixed data types well.
[con] Less interpretable than a single tree; larger and slower to predict; does not extrapolate beyond the training range.

[why] The core principle: averaging reduces variance only if the models are decorrelated. Bagging and feature randomness exist precisely to make the trees different enough that averaging them cancels errors rather than reinforcing shared mistakes.`
  },
  {
    id: "algo4", cat: "algo", idx: 4,
    q: "Explain how boosting algorithms like AdaBoost or XGBoost work.",
    a: `Boosting builds a strong model by **adding weak models one at a time, each correcting the errors of the ones before it**.

Unlike bagging (which trains many models independently and averages them), boosting is *sequential*: each new model focuses on the examples the current ensemble gets wrong. Errors get progressively fixed.

**AdaBoost** does this by reweighting examples. It trains a weak learner, increases the weight on the examples it misclassified, and trains the next learner to focus on those harder cases. The final prediction is a weighted vote of all the learners, where more accurate learners count more.

**Gradient boosting (and XGBoost)** generalises this. Instead of reweighting, each new tree is trained to predict the **residual errors** — the gradient of the loss — left by the current ensemble. Each tree nudges the prediction in the direction that most reduces the loss, so the ensemble descends the loss function tree by tree.

**XGBoost** is an optimised, regularised gradient boosting implementation that adds: explicit regularisation to control tree complexity, second-order (Newton) information for better steps, clever handling of missing values, and heavy engineering for speed. It is a dominant choice for tabular data.

[pro] Very high accuracy on structured/tabular data; flexible loss functions.
[con] Sequential, so slower to train than a random forest; more sensitive to noise and to hyperparameters; can overfit without regularisation and early stopping.

[why] The essence: bagging reduces *variance* by averaging independent models, while boosting reduces *bias* by sequentially correcting errors. Both are ensembles, but they attack different parts of the error.`
  },
  {
    id: "algo5", cat: "algo", idx: 5,
    q: "What is the difference between bagging and boosting?",
    a: `Both are ensemble methods that combine many models, but they differ in **how the models are built and what error they reduce**.

**Bagging (e.g. random forest)** trains models **in parallel and independently**, each on a different bootstrap sample of the data, then averages (or votes) their predictions. Because the models are independent, averaging cancels their random errors and **reduces variance**. It is the cure for models that overfit.

**Boosting (e.g. AdaBoost, XGBoost)** trains models **sequentially**, each one focusing on the examples the previous models got wrong, then combines them with weights. By progressively fixing mistakes, it **reduces bias**, building a strong model from weak ones.

The contrast, point by point:
- **Training:** bagging is parallel and independent; boosting is sequential and dependent.
- **Error targeted:** bagging attacks variance; boosting attacks bias.
- **Base learners:** bagging uses strong, low-bias learners (deep trees); boosting uses weak, high-bias learners (shallow trees / stumps).
- **Overfitting:** bagging resists it by averaging; boosting is more prone to it and relies on regularisation and early stopping.
- **Weighting:** bagging weights all models equally; boosting weights by accuracy and focuses on hard examples.

[why] The one-line summary: bagging averages independent models to smooth out variance; boosting stacks corrective models to reduce bias. Random forests and XGBoost are the canonical examples of each.`
  },
  {
    id: "algo6", cat: "algo", idx: 6,
    q: "How do convolutional layers in CNNs capture spatial features?",
    a: `Convolutional layers capture spatial features by **sliding small learnable filters across the image and detecting local patterns wherever they occur**.

A convolutional filter is a small grid of weights (say $3\\times3$). It slides across the image, and at each position computes a weighted sum of the pixels it covers, producing one value in an output *feature map*. A high value means the filter's pattern is present at that spot. Because the *same* filter is applied everywhere, it detects its pattern regardless of position.

Three properties make this work for spatial data:
- **Local connectivity.** Each output depends only on a small neighbourhood, matching how meaningful visual structure (edges, corners) is local.
- **Parameter sharing.** One filter's weights are reused across the whole image, which slashes parameters and gives **translation invariance** — a feature is detected wherever it appears.
- **Hierarchy through depth.** Early layers learn simple features (edges, colours). Later layers combine those into complex ones (textures, shapes, then objects). Stacking builds a hierarchy from primitives to concepts.

**Pooling** layers between convolutions downsample the feature maps, shrinking spatial size, adding robustness to small shifts, and widening the region each later neuron effectively sees.

[why] The contrast with a fully connected layer is the point. A dense layer would connect every pixel to every neuron — enormous parameter counts and no notion of locality. Convolution bakes in the prior that *nearby pixels relate and patterns repeat across space*, which is exactly what images are like, so it learns efficiently from far less data.`
  },
  {
    id: "algo7", cat: "algo", idx: 7,
    q: "What is attention in the context of neural networks, and why is it useful?",
    a: `**Attention** lets a model weigh different parts of the input by relevance when producing each part of the output, instead of treating all input equally.

The intuition: when you translate a sentence, each output word depends most on a few specific input words. Attention gives the model this ability — for each output position, it computes a set of weights over the input positions and forms a weighted combination, focusing on what matters.

Mechanically it works with three vectors per element: a **query**, a **key**, and a **value**. The query (what I'm looking for) is compared against every key (what each element offers) to produce relevance scores; those scores are normalised with softmax into weights; and the output is the weighted sum of the values:
$$\\text{Attention}(Q, K, V) = \\text{softmax}\\!\\left(\\frac{QK^\\top}{\\sqrt{d_k}}\\right)V$$
The $\\sqrt{d_k}$ scaling keeps the scores in a stable range.

Why it is useful:
- **Long-range dependencies.** It connects distant elements directly, unlike RNNs where information must survive many sequential steps and tends to fade.
- **Parallelism.** All positions are processed at once, not step by step, so training is far faster than recurrent models.
- **Interpretability.** The attention weights show which inputs the model relied on.

[why] Attention is the foundation of the **transformer**, and its ability to relate any two positions directly and in parallel is why transformers replaced RNNs and now power modern language models. *Self-attention* — where a sequence attends to itself — is what lets each word's representation be informed by every other word in its context.`
  },
  {
    id: "algo8", cat: "algo", idx: 8,
    q: "How does a long short-term memory (LSTM) unit work, and what problems does it solve?",
    a: `An **LSTM** is a recurrent unit designed to remember information over long sequences, solving the **vanishing-gradient problem** that cripples plain RNNs.

The problem it solves: a standard RNN passes information forward step by step, but during training the gradient must flow *backward* through every step. Over long sequences it shrinks toward zero (or blows up), so the network cannot learn dependencies between distant elements — it effectively forgets the early part of a sequence.

The LSTM fixes this with a **cell state**, a memory conveyor belt that runs straight through the sequence with only minor, controlled edits. Because information can travel along it largely unchanged, gradients flow without vanishing. Three **gates** — small neural layers with sigmoid outputs in $[0,1]$ — control what happens to this memory:
- **Forget gate.** Decides what to erase from the cell state.
- **Input gate.** Decides what new information to write in.
- **Output gate.** Decides what part of the cell state to expose as the unit's output.

Because the gates are *learned*, the LSTM figures out on its own what to keep, discard, and surface at each step, letting it hold relevant context over long spans.

[pro] Captures long-range dependencies; the standard for sequence tasks before transformers.
[con] Still sequential, so slow to train and hard to parallelise; largely superseded by transformers for long contexts, which relate distant positions directly rather than passing memory step by step.

[why] The key idea is the *gated cell state*: a protected memory path with learned read/write/erase controls, which keeps both information and gradients alive across long sequences.`
  },
  {
    id: "algo9", cat: "algo", idx: 9,
    q: "What are the key differences between GANs and VAEs?",
    a: `Both are generative models that learn to create new data, but they **differ in how they learn and what they optimise**.

A **VAE (Variational Autoencoder)** learns an explicit, structured latent space. An encoder maps inputs to a distribution in latent space, and a decoder reconstructs data from samples of it. It is trained to maximise a reconstruction quality while keeping the latent space close to a simple prior (via a KL term), so you can sample from that space to generate new data.

A **GAN (Generative Adversarial Network)** learns through a contest between two networks. A *generator* creates fake samples from noise; a *discriminator* tries to tell real from fake. They train against each other — the generator improves until its fakes fool the discriminator. There is no explicit reconstruction; the signal comes entirely from the adversarial game.

The differences that matter:
- **Output quality:** GANs typically produce **sharper, more realistic** samples (images especially). VAEs tend to produce **blurrier** outputs, a side effect of their reconstruction objective.
- **Latent space:** VAEs give a **smooth, structured, interpretable** latent space you can navigate; GAN latent spaces are less structured.
- **Training stability:** VAEs train **stably** with a clear loss. GANs are **notoriously unstable** — prone to mode collapse (generating limited variety) and delicate to balance.
- **Likelihood:** VAEs optimise a bound on data likelihood; GANs do not model likelihood at all.

[why] The trade-off in one line: VAEs give stable training and a usable latent space at the cost of blurrier samples; GANs give stunning samples at the cost of tricky training. Which you pick depends on whether you value sample fidelity or a controllable, stable model.`
  },
  {
    id: "algo10", cat: "algo", idx: 10,
    q: "How does transfer learning work, and when would you use it?",
    a: `**Transfer learning** reuses a model trained on one task as the starting point for a related task, instead of training from scratch.

The reason it works: a model trained on a large dataset learns *general-purpose features* in its early layers. A vision model learns edges, textures, and shapes; a language model learns grammar and meaning. These features are useful far beyond the original task, so you can carry them over.

The usual workflow:
- Take a model **pre-trained** on a large dataset (e.g. ImageNet, or a large text corpus).
- **Replace the final layer(s)** with ones suited to your task.
- Either **freeze** the early layers and train only the new head (when your data is small), or **fine-tune** some or all layers at a low learning rate (when you have more data).

**When to use it:**
- **Small dataset.** Training a big model from scratch would overfit; transfer learning borrows knowledge from the large source dataset.
- **Limited compute or time.** You skip the expensive pre-training.
- **Your task resembles the source task.** The closer the domains, the more the features transfer.

[pro] Far less data and compute needed; faster to a strong model; often better accuracy than training from scratch.
[con] Works best when source and target are similar — a large domain gap limits the benefit (*negative transfer* can even hurt); the pre-trained model may carry biases from its original data.

[why] Transfer learning is why modern practice rarely trains from scratch. It is the foundation of using pre-trained CNNs for vision and, above all, of adapting large pre-trained language models to specific tasks — the dominant paradigm today.`
  },
  {
    id: "algo11", cat: "algo", idx: 11,
    q: "What are the trade-offs of using pre-trained models in production systems?",
    a: `Pre-trained models bring strong capability quickly, but they carry real costs and risks that matter in production.

[pro] **Faster to ship and less data-hungry.** You get strong performance without collecting a huge dataset or running expensive training — often just fine-tuning or even prompting.
[pro] **Strong baseline quality.** They encode knowledge from far more data than you could gather, so they often outperform a from-scratch model.
[pro] **Lower training cost and time.**

[con] **Size and latency.** Large pre-trained models can be slow and memory-heavy to serve, which drives up inference cost and can break latency budgets. Serving them at scale is a genuine engineering problem, often needing quantisation, distillation, or GPUs.
[con] **Limited control and transparency.** You inherit a model you did not build; its internals, training data, and failure modes may be opaque, which complicates debugging and trust.
[con] **Inherited bias and licensing.** The model may carry biases from its training data, and its licence may restrict commercial use — both must be checked.
[con] **Domain mismatch.** If your data differs from what the model was trained on, performance can be worse than expected without adaptation.
[con] **Version and dependency risk.** Relying on an external model ties you to its provider's updates, deprecations, and availability.

[why] The decision comes down to a trade of *capability now* against *control, cost, and risk later*. For most teams the capability wins, but production use demands attention to latency, serving cost, licensing, bias, and a fallback plan if the model or its provider changes — the operational realities that a research prototype ignores.`
  },
  {
    id: "algo12", cat: "algo", idx: 12,
    q: "How does a collaborative filtering recommendation system work?",
    a: `**Collaborative filtering** recommends items by finding patterns in *who liked what*, without needing to understand the items themselves.

The core assumption is social: people who agreed in the past will agree in the future. If you and I both liked the same ten films, then a film I liked but you have not seen is a good recommendation for you. It relies entirely on the user–item interaction history, not on item content.

There are two classic flavours:
- **User-based.** Find users similar to the target user (similar rating patterns), and recommend items those neighbours liked. "People like you also enjoyed…"
- **Item-based.** Find items similar to ones the user already liked, based on being rated similarly *across all users*, and recommend those. "Because you liked X, you might like Y." This is often more stable, since item-item relationships change less than user tastes.

The modern approach is **matrix factorisation**: represent the sparse user–item rating matrix as the product of two smaller matrices of latent factors — one embedding per user, one per item — learned so their dot product predicts ratings. Closeness in this latent space predicts preference.

[pro] Needs no item metadata; can surface surprising, non-obvious recommendations by leveraging the crowd.
[con] The **cold-start problem** — it cannot recommend for brand-new users or items with no interaction history; and it struggles with **sparse** data where most user–item pairs are unobserved.

[why] The defining trait is that it learns from *collective behaviour* rather than item features. That is its strength (no metadata needed, discovers latent taste) and its weakness (helpless without interaction history), which is why production systems usually combine it with content-based methods into a hybrid.`
  },
  {
    id: "algo13", cat: "algo", idx: 13,
    q: "What is matrix factorization, and how does it improve recommendations?",
    a: `**Matrix factorisation** decomposes the big, sparse user–item rating matrix into two small dense matrices of *latent factors*, which turns out to predict preferences far better than working with the raw matrix.

The setup: you have a matrix $R$ where rows are users, columns are items, and entries are ratings — but almost all entries are *missing*, because each user has rated only a handful of items. The task is to fill in the blanks.

Matrix factorisation approximates $R$ as the product of two thin matrices:
$$R \\approx U \\, V^\\top$$
where $U$ has a short latent vector per user and $V$ a short latent vector per item, both of dimension $k$ (say 50). The predicted rating for user $u$ on item $i$ is the dot product of their vectors:
$$\\hat{r}_{ui} = \\mathbf{u}_u^\\top \\mathbf{v}_i$$
The vectors are *learned* by minimising the error on the known ratings, usually with regularisation to prevent overfitting.

Why this improves recommendations:
- **It fills in the gaps.** Once each user and item has a vector, you can score *any* pair — including items a user never saw — enabling recommendation.
- **It discovers latent structure.** The learned dimensions capture hidden factors (a "genre" axis, an "art-house vs blockbuster" axis) automatically, so similar tastes and similar items land close together.
- **It handles sparsity and scale.** Compressing millions of users and items into short vectors is compact and generalises, where the raw sparse matrix has too many holes to work with directly.

[why] The elegant idea: instead of comparing users and items in the enormous sparse rating space, you learn a small *shared latent space* where a simple dot product predicts preference — which is both more accurate and far more scalable. It is the workhorse behind modern collaborative filtering.`
  },
  {
    id: "algo14", cat: "algo", idx: 14,
    q: "Explain the role of dropout in neural networks.",
    a: `**Dropout** is a regularisation technique that randomly switches off a fraction of neurons during training to prevent overfitting.

On each training step, each neuron is temporarily "dropped" — set to zero — with some probability $p$ (say 0.5). So every forward pass uses a different, thinned version of the network. At *test* time, dropout is turned off and all neurons are used, with their outputs scaled to account for the training-time dropping.

Why this reduces overfitting:
- **It prevents co-adaptation.** Neurons cannot rely on specific other neurons always being present, because any of them might vanish on a given step. So each neuron must learn features that are useful on their own, producing more robust, redundant representations.
- **It approximates an ensemble.** Each step trains a different sub-network, and using the full network at test time behaves like averaging over a huge ensemble of these thinned networks — and averaging reduces variance.

[pro] Simple, cheap, and effective; needs no extra data; widely used in fully connected layers.
[con] Slows training convergence (each step sees a crippled network); the drop rate is a hyperparameter to tune; less used in convolutional layers (which have other regularisation) and largely replaced by other techniques in some modern architectures.

[why] The mental model that captures it: dropout forces the network to not put all its trust in any single neuron, so it spreads the learned knowledge redundantly across many neurons — like a team that keeps working even when random members are absent. That redundancy is what generalises.`
  },
  {
    id: "algo15", cat: "algo", idx: 15,
    q: "What are residual connections, and why are they important in deep learning architectures like ResNet?",
    a: `A **residual connection** is a shortcut that lets a layer's input skip ahead and be added to its output, which is what makes very deep networks trainable.

The problem it solves: as networks got deeper, they got *harder* to train, not easier — beyond a point, adding layers made both training and test accuracy *worse*. This was not overfitting; it was an optimisation failure. Gradients degraded across many layers, and deep plain networks struggled even to match shallower ones.

The fix is simple. Instead of asking a block of layers to learn a target mapping $H(x)$ directly, you let it learn the *residual* $F(x) = H(x) - x$, and add the input back:
$$\\text{output} = F(x) + x$$
The $+x$ is the skip connection — the input routed straight past the block and added to its output.

Why this helps so much:
- **Easier optimisation.** If the best thing a block can do is nothing (identity), it just has to drive $F(x)$ toward zero, which is easy. Learning "add a small correction to the input" is easier than learning a full transformation from scratch.
- **Gradient flow.** The skip path gives gradients a direct route backward, bypassing the layers that would otherwise shrink them — so gradients reach early layers intact, defeating the vanishing-gradient problem.

[why] This single idea unlocked truly deep networks — ResNets with 50, 100, even 1000 layers — and skip connections are now standard, including in transformers. The insight is that it is easier to learn a *refinement* of the input than to relearn everything, and the shortcut keeps both information and gradients flowing through great depth.`
  },
  {
    id: "algo16", cat: "algo", idx: 16,
    q: "How do you choose the number of clusters in k-means clustering?",
    a: `Choosing $k$ is the central challenge of k-means, because the algorithm needs it specified up front but the "right" number is rarely obvious. Several methods help, and you triangulate.

**The elbow method.** Run k-means for a range of $k$ values and plot the *within-cluster sum of squares* (how tight the clusters are) against $k$. This always decreases as $k$ grows, but the *rate* of decrease slows sharply once you pass the natural number of clusters. The "elbow" — where adding a cluster stops helping much — suggests a good $k$.

**The silhouette score.** For each point, measure how close it is to its own cluster versus the nearest other cluster, giving a score in $[-1, 1]$. Average it across all points for each $k$, and pick the $k$ with the highest average — it balances tight clusters against well-separated ones. Often more decisive than the elbow.

**The gap statistic.** Compares the clustering's compactness against what you would expect from random data with no structure, choosing the $k$ where real clustering most exceeds random.

**Domain knowledge.** Often the most important input — if the business needs 5 customer segments, that constrains $k$ regardless of what the metrics whisper.

[con] The honest caveat: these are heuristics, not guarantees. The elbow is often ambiguous (no clean bend), and different methods can disagree. k-means also assumes roughly spherical, similar-sized clusters, so if the data violates that, no choice of $k$ fits well.

[why] The practical approach is to combine the elbow and silhouette for candidate values, then sanity-check them against what the clusters *mean* in the domain. There is rarely one correct $k$ — you are choosing a useful simplification, not uncovering a hidden truth.`
  },
  {
    id: "algo17", cat: "algo", idx: 17,
    q: "What is the elbow method in clustering, and how does it work?",
    a: `The **elbow method** is a heuristic for choosing the number of clusters $k$ by finding where adding more clusters stops paying off.

It works from a simple quantity: the **within-cluster sum of squares (WCSS)**, also called inertia — the total squared distance from each point to its cluster's centre. Lower WCSS means tighter, more compact clusters.

The procedure:
- Run k-means for a range of $k$ (say 1 to 10).
- For each, record the WCSS.
- Plot WCSS against $k$.

WCSS always falls as $k$ increases — more clusters means each is smaller and tighter, and at $k = n$ every point is its own cluster with WCSS zero. So you cannot just minimise it. What you look for instead is the **elbow**: the point where the curve bends from a steep drop to a gentle one. Before the elbow, each new cluster genuinely captures real structure and cuts WCSS a lot. After it, extra clusters just split already-coherent groups, so the gains flatten. The elbow marks the natural number of clusters.

[con] The weakness is that the elbow is often **not sharp** — many real curves bend gradually, leaving the choice ambiguous. When that happens, the silhouette score or gap statistic gives a more decisive answer.

[why] The intuition is diminishing returns: you want the $k$ past which extra clusters stop buying meaningful tightness. It is a quick, visual first pass — useful, but best confirmed with a second method rather than trusted alone.`
  },
  {
    id: "algo18", cat: "algo", idx: 18,
    q: "What are autoencoders, and where are they typically used?",
    a: `An **autoencoder** is a neural network trained to reconstruct its own input, forced to pass the data through a narrow bottleneck that makes it learn a compressed representation.

It has two halves. The **encoder** compresses the input into a small latent vector (the bottleneck). The **decoder** reconstructs the original input from that vector. The network is trained to make the output match the input — so the loss is reconstruction error.

The trick is the bottleneck. Because the latent vector is much smaller than the input, the network cannot just copy the data through; it must learn to keep only the *essential* structure needed to rebuild the input. That compressed code is a learned, compact representation of the data. It is *self-supervised* — no labels needed, since the input is its own target.

**Where they are used:**
- **Dimensionality reduction.** A non-linear alternative to PCA — the latent space is a compressed feature representation.
- **Anomaly detection.** Train on normal data; anomalies reconstruct poorly (high error), which flags them. Widely used for fraud and fault detection.
- **Denoising.** Feed corrupted input, train to output the clean version — the network learns to strip noise.
- **Pretraining / representation learning.** The learned encoder gives useful features for downstream tasks.
- **Generative variants (VAEs)** turn the latent space into a proper distribution you can sample from to generate new data.

[why] The essence: by forcing reconstruction through a bottleneck, an autoencoder learns *what matters* in the data without labels. That learned compression is what makes it useful across reduction, anomaly detection, denoising, and generation.`
  },
  {
    id: "algo19", cat: "algo", idx: 19,
    q: "How does a transformer architecture process sequential data?",
    a: `A transformer processes a sequence by **looking at all elements at once and using self-attention to let each element gather context from every other**, rather than stepping through them one at a time.

This is the break from RNNs. An RNN reads a sequence token by token, carrying a hidden state forward — inherently sequential and slow, and prone to forgetting distant context. A transformer drops recurrence entirely and processes the whole sequence in parallel.

The pieces that make it work:
- **Token + positional embeddings.** Each element becomes a vector. Since everything is processed at once, there is no built-in sense of order, so a **positional encoding** is added to tell the model where each token sits in the sequence.
- **Self-attention.** This is the core. Each token forms a query, key, and value; it compares its query against every token's key to decide how much to attend to each, then takes a weighted sum of their values. So each token's new representation is built from the whole sequence, weighted by relevance — directly connecting distant tokens.
- **Multi-head attention.** Several attention operations run in parallel, each learning to focus on different kinds of relationships (syntax, meaning, reference), then combine.
- **Feed-forward layers, residual connections, and normalisation** process and stabilise these representations, stacked into many layers.

Why this is powerful:
[pro] **Parallelism** — the whole sequence at once, so training is far faster than sequential RNNs.
[pro] **Long-range dependencies** — any two tokens are one attention step apart, no matter how far.

[why] The combination of parallel processing and direct any-to-any connections is why transformers replaced RNNs and became the backbone of modern language models. Self-attention is the mechanism; processing the full sequence at once is what makes it fast.`
  },
  {
    id: "algo20", cat: "algo", idx: 20,
    q: "What is the difference between semantic and instance segmentation in computer vision?",
    a: `Both label images at the pixel level, but they differ in **whether they distinguish separate objects of the same type**.

**Semantic segmentation** assigns every pixel a *class*, with no distinction between individual objects. In a photo of three dogs, every dog pixel is simply labelled "dog" — the three dogs merge into one "dog" region. It answers *what* is at each pixel, not *which instance*.

**Instance segmentation** assigns every pixel a class *and* separates individual objects. The three dogs become "dog 1", "dog 2", "dog 3", each with its own distinct mask. It answers both *what* and *which one*.

A quick contrast across the segmentation family:
- **Semantic:** per-pixel class, instances merged. (Three dogs → one "dog" blob.)
- **Instance:** per-pixel class, instances separated, but only for countable "things" — often ignores amorphous background like sky or road. (Three dogs → three separate dog masks.)
- **Panoptic:** combines both — separates countable instances *and* labels background regions, giving a complete scene description.

*Where each fits:* semantic segmentation suits scene understanding where counting does not matter (road vs pavement vs sky for autonomous driving). Instance segmentation suits tasks that need to count or track individual objects (cells in a microscopy image, or people in a crowd).

[why] The distinguishing question is simply: *do you need to tell apart two objects of the same class?* If no, semantic suffices. If yes, you need instance segmentation. It is the difference between "these pixels are dog" and "these pixels are *this particular* dog".`
  },

  // ============ EVALUATION & METRICS ============
  {
    id: "eval1", cat: "eval", idx: 1,
    q: "What metrics would you use to evaluate a regression model?",
    a: `Regression metrics measure **how far predictions land from the true values**, and each frames that error slightly differently.

- **MAE (Mean Absolute Error).** The average absolute difference, $\\frac{1}{n}\\sum |y_i - \\hat{y}_i|$. In the target's own units and robust to outliers, since it does not square errors. Use it when all errors should count proportionally.
- **MSE (Mean Squared Error).** The average squared difference, $\\frac{1}{n}\\sum (y_i - \\hat{y}_i)^2$. It punishes large errors much harder than small ones, so use it when big misses are especially costly — but it is sensitive to outliers and in squared units.
- **RMSE.** The square root of MSE, which brings the metric back into the target's units while keeping MSE's heavy penalty on large errors. The most common single headline metric.
- **$R^2$ (coefficient of determination).** The fraction of variance in the target the model explains, from 1 (perfect) downward (0 means no better than predicting the mean; negative means worse). Good for a scale-free sense of fit, but it can be misleading on its own.
- **MAPE (Mean Absolute Percentage Error).** Error as a percentage, useful when relative error matters — but it breaks when true values are near zero.

[why] There is no single "best" metric; the choice encodes what you care about. If large errors are disproportionately bad, use RMSE/MSE; if you want robustness to outliers and an interpretable average, use MAE; if you want to communicate explained variance, add $R^2$. In practice, report a couple together so one metric's blind spot is covered by another.`
  },
  {
    id: "eval2", cat: "eval", idx: 2,
    q: "Explain precision, recall, and F1-score. How do they relate?",
    a: `These three metrics evaluate classification when you care about **the quality of positive predictions**, especially with imbalanced classes where accuracy misleads.

Start from the four outcomes: true positives (TP), false positives (FP), true negatives (TN), false negatives (FN).

**Precision** — of the cases the model flagged positive, how many really were?
$$\\text{Precision} = \\frac{TP}{TP + FP}$$
It answers: *when the model says yes, how often is it right?* High precision means few false alarms.

**Recall** — of the actual positives, how many did the model catch?
$$\\text{Recall} = \\frac{TP}{TP + FN}$$
It answers: *of all the real positives, how many did we find?* High recall means few misses.

**The tension.** These two usually trade off. Lower the decision threshold and you catch more positives (recall up) but let in more false alarms (precision down), and vice versa. Which you favour depends on the cost of each error: for cancer screening, recall matters most (never miss a case); for spam filtering, precision matters most (never bin a real email).

**F1-score** balances them as their *harmonic* mean:
$$F_1 = 2 \\cdot \\frac{\\text{Precision} \\cdot \\text{Recall}}{\\text{Precision} + \\text{Recall}}$$
The harmonic mean is used because it punishes imbalance — you only get a high F1 if *both* precision and recall are high. A model that scores 1.0 on one and 0.0 on the other gets an F1 near 0, not 0.5.

[why] The set exists because **accuracy fails on imbalanced data** — a model calling everything "negative" on a 99%-negative dataset scores 99% accuracy while catching zero positives. Precision, recall, and F1 focus on the positive class, exposing that failure. Choose based on which error hurts more.`
  },
  {
    id: "eval3", cat: "eval", idx: 3,
    q: "What is the ROC curve, and how is AUC used to evaluate models?",
    a: `The **ROC curve** shows how a classifier's trade-off between catching positives and raising false alarms changes as you vary its decision threshold. **AUC** summarises that curve in a single number.

A classifier outputs a probability, and you pick a threshold to turn it into a yes/no. Different thresholds give different behaviour. The ROC curve plots this across *all* thresholds, with two axes:
- **True Positive Rate (recall)** on the y-axis — the fraction of actual positives caught.
- **False Positive Rate** on the x-axis — the fraction of actual negatives wrongly flagged.

Each threshold gives one point; sweeping the threshold traces the curve. A model that ranks positives above negatives well hugs the **top-left corner** (high catch rate, low false alarms). A model no better than random guessing sits on the **diagonal**.

**AUC (Area Under the Curve)** is the area beneath this curve, from 0.5 (random) to 1.0 (perfect). It has a clean interpretation: **AUC is the probability that the model ranks a randomly chosen positive higher than a randomly chosen negative.** So it measures *ranking quality* independent of any specific threshold.

[pro] Threshold-independent — judges the model's overall discrimination, not one operating point; and unaffected by the *chosen* threshold.
[con] It can be **overly optimistic on heavily imbalanced data**, because the false-positive rate has a huge negative denominator that hides many false positives. In that case a **Precision–Recall curve** is more informative, since it focuses on the positive class.

[why] Use AUC/ROC to compare models' ranking ability and when classes are reasonably balanced. Switch to Precision–Recall AUC when positives are rare and false positives are costly — the ROC can look great while the model floods you with false alarms.`
  },
  {
    id: "eval4", cat: "eval", idx: 4,
    q: "What is the difference between a confusion matrix and a classification report?",
    a: `They are two views of classification performance: one shows the **raw counts of outcomes**, the other **summarises them into metrics**.

A **confusion matrix** is a table cross-tabulating predicted labels against actual labels. For binary classification it is a 2×2 grid of counts:
- True Positives — predicted positive, actually positive.
- False Positives — predicted positive, actually negative.
- False Negatives — predicted negative, actually positive.
- True Negatives — predicted negative, actually negative.

It is the *raw material*: it shows exactly what kinds of mistakes the model makes and how often. Crucially, it reveals *which* classes get confused with which — invaluable for multi-class problems, where you can see, say, that the model mixes up "cat" and "dog" but never "cat" and "car".

A **classification report** takes those raw counts and computes the standard *derived metrics* per class: precision, recall, F1-score, and support (the number of true instances of each class), usually with averaged totals. It is the summarised, human-readable scorecard.

So the relationship is direct: the classification report is *computed from* the confusion matrix. The matrix gives the counts; the report turns them into precision, recall, and F1.

[why] Use them together. The confusion matrix diagnoses *where* the model fails (which specific confusions), while the classification report quantifies *how well* it does per class in comparable metrics. The matrix is for understanding errors; the report is for scoring and comparing.`
  },
  {
    id: "eval5", cat: "eval", idx: 5,
    q: "How do you assess the effectiveness of a clustering algorithm?",
    a: `Clustering has no labels to check against, so evaluation splits into two cases: **when you have ground-truth labels and when you do not**.

**Without labels (internal metrics)** — judge the clustering by its own geometry:
- **Silhouette score.** For each point, compares how close it is to its own cluster versus the nearest other cluster, averaged over all points, in $[-1,1]$. Higher means clusters are tight and well-separated. The most common go-to.
- **Davies–Bouldin index.** Average similarity between each cluster and its most similar one; *lower* is better.
- **Within-cluster sum of squares (inertia).** Cluster tightness — used in the elbow method to choose $k$.

These measure two things good clusters have: **cohesion** (points close within a cluster) and **separation** (clusters far apart).

**With labels (external metrics)** — if you happen to have true groupings, compare the clustering against them:
- **Adjusted Rand Index (ARI)** — agreement between predicted and true groupings, corrected for chance.
- **Normalised Mutual Information (NMI)** — how much knowing the cluster tells you about the true label.

**Beyond metrics:** the ultimate test is often **usefulness and interpretability**. Do the clusters correspond to meaningful, actionable groups in the domain? A clustering with a mediocre silhouette that cleanly separates your customer segments may be more valuable than a geometrically tidy one that means nothing.

[why] The honest reality: clustering is unsupervised, so there is no single correct answer. You combine internal metrics (is the structure geometrically sound?) with domain judgement (does the structure *mean* anything?). Metrics guide you; usefulness decides.`
  },
  {
    id: "eval6", cat: "eval", idx: 6,
    q: "What is the difference between offline and online evaluation of models?",
    a: `The difference is **whether you evaluate on historical data before deployment or on live traffic after it**.

**Offline evaluation** tests the model on a *held-out historical dataset* before it ships. You compute metrics — accuracy, AUC, RMSE — on data the model has not seen. It is fast, cheap, repeatable, and risk-free, since no real users are involved. It is how you develop, compare, and select models.

**Online evaluation** tests the model on *live users in production*, typically through an **A/B test**: route some traffic to the new model, some to the old, and compare real outcomes — clicks, conversions, revenue, engagement. It measures actual business impact under real conditions.

The crucial gap between them is that **offline metrics do not always predict online results**. A model with better offline AUC can perform *worse* live, because:
- Offline data reflects the *past*; live behaviour shifts.
- Offline metrics (AUC) are proxies for what you actually care about (revenue), and the proxy can mislead.
- A recommender changes what users see, which changes their behaviour — a feedback loop offline data cannot capture.

[why] The two are complementary stages, not competitors. Offline evaluation is the **filter** — cheap and fast, so you use it to weed out weak models and pick candidates. Online evaluation is the **verdict** — expensive and slow, but it measures true impact, so it decides what actually ships. You never skip straight to online (too costly and risky to test everything live), and you never trust offline alone (it can lie about real-world impact). Offline narrows the field; online confirms the winner.`
  },
  {
    id: "eval7", cat: "eval", idx: 7,
    q: "How do you choose an evaluation metric for imbalanced datasets?",
    a: `On imbalanced data, the guiding rule is **avoid accuracy and choose a metric that focuses on the rare, important class**.

The trap first: with 99% negatives, a model that predicts "negative" for everything scores 99% accuracy while catching *zero* positives. Accuracy is dominated by the majority class and hides total failure on the minority — which is usually the class you care about (fraud, disease, churn).

What to use instead, and why:
- **Precision and recall.** These focus on the positive class directly. Recall asks how many real positives you caught; precision asks how many of your positive flags were right. Report both.
- **F1-score.** Their harmonic mean, a single balanced number when you need one — high only if both are high.
- **Precision–Recall AUC.** Often the *best* summary for heavy imbalance, because it plots precision against recall across thresholds and ignores the easy true negatives entirely.
- **ROC-AUC** — usable, but can look **misleadingly good** on severe imbalance, because its false-positive-rate axis has a huge negative denominator that masks many false positives. Prefer PR-AUC when positives are rare.

**The deeper step:** choose based on the *cost of each error*. Missing a fraud case (false negative) may cost far more than a false alarm (false positive), which means recall matters most. Weigh precision and recall by what the mistakes actually cost in your domain.

[why] The principle is that a metric must reflect *what you care about*, and on imbalanced data you care about the rare class. Accuracy averages over everything and drowns it out; precision, recall, F1, and PR-AUC spotlight it. Pick the one whose emphasis matches which error is more expensive.`
  },
  {
    id: "eval8", cat: "eval", idx: 8,
    q: "What is the purpose of an A/B test, and how would you implement it for a recommendation system?",
    a: `An **A/B test** measures the *causal* effect of a change by randomly splitting users into groups and comparing outcomes — the gold standard for knowing whether a new model actually helps.

The purpose is to answer "does this change improve things?" without confounding. Because users are assigned *randomly*, the only systematic difference between groups is the change itself, so any difference in outcomes can be attributed to it. This is what offline metrics cannot give you: real causal impact on real behaviour.

**Implementing it for a recommender:**
- **Split users randomly.** Group A (control) gets the current recommender; group B (treatment) gets the new one. Randomise by user (not by session) so a person has a consistent experience.
- **Choose the metric before you start.** Pick the primary business metric — click-through rate, conversion, revenue per user, or engagement — and decide it in advance to avoid cherry-picking afterwards.
- **Size the test.** Use a power calculation to determine how many users and how long you need to detect a meaningful effect, given the baseline rate and variance. Too small and you cannot trust the result.
- **Run and monitor.** Let it run long enough to cover weekly cycles and avoid novelty effects, while watching guardrail metrics for harm.
- **Analyse for significance.** Test whether the difference is statistically significant (not noise), typically checking a p-value or confidence interval, and consider practical significance too — a tiny but "significant" lift may not be worth shipping.

**Recommender-specific pitfalls:** novelty effects (users click new things just because they are new — run long enough to fade), and network/feedback effects where recommendations change future behaviour.

[why] The core value is *causality through randomisation*. Offline metrics tell you a model ranks better on past data; only an A/B test tells you it makes real users behave better — which is the question that actually decides whether to ship.`
  },
  {
    id: "eval9", cat: "eval", idx: 9,
    q: "How do you evaluate time-series models?",
    a: `Time-series evaluation has one non-negotiable rule that sets it apart: **you must respect time order and never let the future leak into the past**.

**The splitting is different.** You cannot shuffle and split randomly — that would train on future data and test on past, which leaks information and gives a fantasy score. Instead you split *chronologically*: train on earlier data, test on later. Two standard schemes:
- **Rolling / expanding window (walk-forward validation).** Train on a window, test on the next period, then roll forward and repeat. This mimics how the model is actually used — always predicting the future from the past — and gives several test periods to average over.

**The metrics** are mostly the regression metrics, chosen for what matters:
- **MAE / RMSE** for absolute error in the series' units (RMSE punishing large misses harder).
- **MAPE** for percentage error, useful for communicating relative accuracy — but it breaks near zero values.
- **Comparison to a baseline** is essential: does the model beat a *naive forecast* (e.g. "tomorrow equals today" or a seasonal naive)? A complex model that cannot beat "same as last week" is not earning its keep.

**Watch for:** seasonality and trend (evaluate across full cycles, not a fragment), and non-stationarity (patterns drift, so recent performance matters more than distant).

[why] The defining constraint is temporal integrity. Every standard cross-validation instinct — shuffle, random folds — is *wrong* here, because it lets the model peek at the future. Walk-forward validation plus a naive baseline is the honest way to know whether a time-series model genuinely predicts what has not happened yet.`
  },
  {
    id: "eval10", cat: "eval", idx: 10,
    q: "What is uplift modeling, and how is it evaluated?",
    a: `**Uplift modelling** predicts the *causal effect* of an action on an individual — not whether an outcome will happen, but whether your intervention *changes* it.

The distinction is the whole point. A normal churn model predicts *who will churn*. An uplift model predicts *who will stay because you sent them an offer* — that is, who is genuinely *persuadable*. It targets people whose behaviour the action actually changes, avoiding wasted effort on those who would act the same way regardless.

It divides customers into four types by how they respond to being treated:
- **Persuadables** — respond positively only *because* of the treatment. Your target.
- **Sure things** — would convert anyway; treating them wastes resources.
- **Lost causes** — will not convert regardless; treating them wastes resources.
- **Sleeping dogs** — treatment makes them *less* likely to convert (an offer annoys them). Actively avoid.

Uplift is the difference in outcome probability between treating and not treating: $P(\\text{outcome} \\mid \\text{treated}) - P(\\text{outcome} \\mid \\text{not treated})$. It is learned from experimental data with a treatment and control group.

**How it is evaluated** — standard classification metrics do not apply, because you never observe both treated and untreated outcomes for the *same* person (the fundamental problem of causal inference). Instead:
- **Uplift curve / Qini curve.** Rank people by predicted uplift, then plot the cumulative incremental gain as you treat from highest predicted uplift downward. A good model shows most of the gain concentrated in the top-ranked group.
- **Qini coefficient.** Summarises that curve into a single number, analogous to AUC — how much better the model targets than random.

[why] The essence: uplift modelling answers "who should I act on?" rather than "what will happen?" It optimises for *incremental* impact, which is what actually matters when an action has a cost — and it is evaluated by how well it concentrates real incremental gains in the people you choose to target.`
  },
  {
    id: "eval11", cat: "eval", idx: 11,
    q: "How would you identify if your model is suffering from data leakage?",
    a: `**Data leakage** is when information that would not truly be available at prediction time sneaks into training, inflating performance in a way that collapses in production. You detect it through a mix of warning signs and disciplined checks.

**The red flags:**
- **Performance that is too good to be true.** Near-perfect accuracy on a genuinely hard problem is the classic tell. Real problems are messy; a suspiciously easy win usually means the model found a shortcut it should not have.
- **A big gap between validation and production.** The model scores brilliantly offline but fails once deployed — a hallmark of leakage that existed in your test setup but not in reality.
- **One feature dominating implausibly.** If feature importance shows a single feature carrying almost all the signal, ask *why*. It may be a proxy for the target or contain future information.

**The disciplined checks:**
- **Audit each feature for time validity.** For every feature, ask: *would this value genuinely be known at the moment of prediction?* A feature like "date the account was closed" when predicting closure is leakage — it encodes the answer.
- **Check for target proxies.** A feature so correlated with the target that it is effectively a restatement of it (e.g. "number of late-payment reminders sent" when predicting default).
- **Verify preprocessing was fit on training only.** Fitting a scaler, imputer, or encoder on the *full* dataset before splitting leaks test statistics into training. Everything must be fit inside the training fold.
- **Watch grouped/temporal structure.** The same user split across train and test, or future rows in the training set, both leak.

[why] The two big causes to internalise: **target leakage** (a feature reveals the answer or uses future information) and **train–test contamination** (preprocessing or splitting lets test data influence training). The defence is a habit: split first, fit preprocessing on train only, and interrogate every feature with "would I really know this *before* the outcome?"`
  },
  {
    id: "eval12", cat: "eval", idx: 12,
    q: "What is a calibration curve, and why is it useful for probabilistic models?",
    a: `A **calibration curve** checks whether a model's predicted probabilities mean what they claim — that is, whether events it calls "70% likely" actually happen about 70% of the time.

A model can *rank* well (good AUC) yet have *miscalibrated* probabilities. It might correctly order risky and safe cases while systematically overstating everyone's risk. Ranking metrics miss this, but it matters whenever you use the probability itself — for pricing, expected-value decisions, or thresholds.

**How the curve is built:** group predictions into bins by predicted probability (0–0.1, 0.1–0.2, and so on). For each bin, plot the *average predicted probability* on the x-axis against the *actual observed frequency* of the event on the y-axis. A perfectly calibrated model lies on the **diagonal** — predicted matches observed everywhere. Curves above the diagonal mean the model *under*-predicts; below means it *over*-predicts.

**Why it matters:**
- When you *act on the probability itself*, calibration is essential. If a model says a loan has a 10% default chance and you price accordingly, you need that 10% to be real, not a mislabelled 30%.
- Some models are poorly calibrated by default — SVMs and boosted trees often are, tending to push probabilities toward 0 and 1.

**Fixing miscalibration:** post-hoc methods like **Platt scaling** (fit a logistic regression on the scores) or **isotonic regression** (a flexible monotonic mapping) recalibrate the outputs using a held-out set.

[why] The core distinction: *discrimination* (can the model separate classes — AUC) is different from *calibration* (are its probabilities trustworthy). A model can be great at one and poor at the other. Whenever the probability is a number you actually use, not just a ranking, calibration is what tells you it can be trusted.`
  },
  {
    id: "eval13", cat: "eval", idx: 13,
    q: "How do you monitor the performance of a deployed machine learning model?",
    a: `Monitoring a deployed model means watching for the ways it silently degrades in production, because unlike normal software it can *fail without erroring* — it keeps returning confident predictions that have quietly become wrong.

Monitoring splits into layers:

**Model performance** — the direct question of whether predictions are still good. The catch is that **true labels are often delayed** (you learn if a loan defaulted months later). So you track:
- Actual accuracy/AUC/etc. *once labels arrive*, comparing against the training baseline.
- **Proxy metrics** in the meantime — for a recommender, click-through rate; for any model, prediction confidence distributions.

**Data drift** — has the *input* distribution shifted away from the training data? Compare live feature distributions against the training distribution using statistical tests (e.g. KS test, PSI). Drift is an early warning that performance may soon degrade even before labels confirm it.

**Prediction drift** — has the distribution of the model's *outputs* shifted? A sudden change in the rate of positive predictions is a red flag worth investigating.

**Data quality** — upstream pipeline breakages: nulls, schema changes, out-of-range values, features going stale. Often the most common real-world failure, and it is silent unless watched.

**Operational health** — the standard software metrics: latency, throughput, error rate, resource use. A model is also a service and must stay up and fast.

**Closing the loop:** define thresholds that trigger **alerts**, and decide in advance what a breach does — retrain, roll back, or page a human. Monitoring without a response plan is just dashboards.

[why] The reason all this is necessary: a model's world *changes* after deployment (drift), while the model stays frozen — so performance decays even though nothing "broke". Monitoring exists to catch that silent decay, ideally via *leading* indicators (data and prediction drift) before the *lagging* one (measured performance) confirms the damage.`
  },
  {
    id: "eval14", cat: "eval", idx: 14,
    q: "What is multi-class log loss, and when would you use it?",
    a: `**Multi-class log loss** (categorical cross-entropy) measures how good a classifier's *predicted probabilities* are across several classes, rewarding confident correct predictions and punishing confident wrong ones.

Unlike accuracy, which only checks whether the top prediction is right, log loss looks at the *full probability distribution* the model outputs and asks how much probability it placed on the true class. For $N$ samples and $K$ classes:
$$\\text{LogLoss} = -\\frac{1}{N} \\sum_{i=1}^{N} \\sum_{k=1}^{K} y_{ik} \\log(\\hat{p}_{ik})$$
where $y_{ik}$ is 1 if sample $i$ truly belongs to class $k$ (else 0), and $\\hat{p}_{ik}$ is the predicted probability. Since only the true class's term survives the $y_{ik}$, this reduces to $-\\frac{1}{N}\\sum_i \\log(\\hat{p}_{i, \\text{true}})$ — the average negative log-probability assigned to the correct class.

The behaviour that defines it: it **punishes confident mistakes severely**. Predicting the true class with probability 0.01 contributes $-\\log(0.01) \\approx 4.6$, a huge penalty, while predicting it with 0.9 contributes only $\\approx 0.1$. So the model is pushed not just to be right, but to be *well-calibrated and appropriately confident*.

**When to use it:**
- When you care about **probability quality**, not just the top-1 label — e.g. downstream decisions use the probabilities.
- As the **training loss** for multi-class classifiers (it is what neural nets with softmax minimise).
- In competitions and evaluations where confident wrong answers should be penalised more than hesitant ones.

[why] The contrast with accuracy is the reason it exists. Accuracy is blunt — right or wrong. Log loss is graded — it rewards a model for being confident when correct and cautious when uncertain, and it punishes overconfident errors hardest. Use it whenever the *quality of the probabilities* matters, not merely whether the argmax is right.`
  },
  {
    id: "eval15", cat: "eval", idx: 15,
    q: "Explain the difference between mean absolute error (MAE) and mean squared error (MSE).",
    a: `Both average the size of prediction errors, but they differ in **how harshly they treat large errors** — and that difference drives when to use each.

**MAE** averages the *absolute* errors:
$$\\text{MAE} = \\frac{1}{n} \\sum_{i=1}^{n} |y_i - \\hat{y}_i|$$
Every error counts in proportion to its size. An error of 10 contributes exactly twice an error of 5.

**MSE** averages the *squared* errors:
$$\\text{MSE} = \\frac{1}{n} \\sum_{i=1}^{n} (y_i - \\hat{y}_i)^2$$
Squaring means large errors dominate. An error of 10 contributes *four* times an error of 5, not twice.

The consequences of that squaring:
- **Outlier sensitivity.** MSE is heavily swayed by a few large errors, so it is sensitive to outliers. MAE is robust to them, treating a big miss proportionally.
- **Units.** MAE is in the target's units (directly interpretable). MSE is in *squared* units (harder to interpret) — which is why RMSE, its square root, is often reported instead.
- **What they optimise toward.** Minimising MSE pulls predictions toward the *mean* of the target; minimising MAE pulls them toward the *median*, which is why MAE-trained models are more robust to skew.
- **Gradients.** MSE has a smooth gradient that grows with error (helpful for optimisation); MAE has a constant gradient that is non-differentiable at zero.

[why] The choice is a statement about outliers. Use **MSE/RMSE** when large errors are disproportionately costly and you want the model to avoid them at all costs. Use **MAE** when outliers exist but should not dominate, and you want an interpretable, robust average error. The squaring is the whole difference — everything else follows from it.`
  },
  {
    id: "eval16", cat: "eval", idx: 16,
    q: "What is a baseline model, and why is it important?",
    a: `A **baseline model** is a deliberately simple model that sets the minimum bar any real model must clear to be worth its complexity.

It is the simplest reasonable predictor for the problem:
- For **classification**, predicting the majority class every time, or a simple logistic regression.
- For **regression**, always predicting the mean (or median) of the target.
- For **time series**, a naive forecast — "tomorrow equals today", or a seasonal naive.
- More generally, a simple, well-understood model (logistic regression, a shallow tree) before anything complex.

Why it is important:
- **It gives your metrics meaning.** "95% accuracy" sounds great until you learn 95% of the data is one class — the majority-class baseline *also* scores 95%, so your model added nothing. Without a baseline, a metric is a number with no reference point.
- **It justifies complexity.** A complex model must *beat* the baseline by enough to earn its extra cost, opacity, and maintenance burden. If a deep model barely edges out logistic regression, the simple model wins on every practical ground.
- **It catches problems early.** If even a baseline does surprisingly well, suspect leakage. If nothing beats a trivial baseline, suspect the features carry no signal.
- **It anchors expectations** for stakeholders and guides where to invest effort.

[why] The principle is that *performance is only meaningful relative to a reference*. A baseline is that reference — the "did we actually achieve anything?" check. Always build one first, because a sophisticated model that cannot beat "predict the mean" is not a success, however impressive it looks in isolation.`
  },
  {
    id: "eval17", cat: "eval", idx: 17,
    q: "How do you interpret Shapley values for feature importance?",
    a: `**Shapley values** explain a single prediction by fairly distributing it among the features — telling you exactly how much each feature pushed *this* prediction above or below the average.

The idea comes from cooperative game theory. Treat the features as "players" cooperating to produce a prediction, and ask: what is each feature's fair share of the outcome? The Shapley value answers this by considering the feature's *marginal contribution* — how much the prediction changes when the feature is added — averaged over *all possible orderings* in which features could be added. Averaging over every ordering is what makes the attribution fair and consistent, rather than dependent on an arbitrary sequence.

**How to read them:**
- Each feature gets a value that is *signed*: positive means it pushed the prediction **up**, negative means **down**, for this specific case.
- The magnitude is how *much* it pushed. A large absolute value means a strong influence on this prediction.
- They **sum exactly** to the difference between this prediction and the model's average prediction — a complete, additive decomposition. Nothing is unexplained.

*Example:* a loan is denied. Shapley values might show "low income" pushed the denial risk up by 0.3, "long credit history" pulled it down by 0.1, and so on — adding up to why this particular applicant scored as they did.

**Local vs global:** each Shapley value is *local* (explains one prediction). Averaging their absolute values across many predictions gives a *global* feature-importance ranking.

[pro] Solid theoretical grounding (the unique attribution satisfying fairness axioms); works for any model; both local and global explanations.
[con] Computationally expensive (exact values require all feature subsets), so implementations like SHAP use approximations.

[why] Their strength is *fair, consistent, additive* attribution grounded in theory — they tell you not just *which* features matter overall, but precisely *how each feature moved this one prediction*, which is what you need to explain individual decisions.`
  },
  {
    id: "eval18", cat: "eval", idx: 18,
    q: "What are counterfactual explanations in interpretability?",
    a: `A **counterfactual explanation** answers "what would need to change for the model to give a different decision?" — describing the smallest change to the input that flips the outcome.

Instead of explaining *why* a decision was made through feature weights, it explains through an *alternative scenario*. For a rejected loan, a counterfactual is: *"Had your income been £5,000 higher, the loan would have been approved."* It shows the nearest version of the input that would have received the desired outcome.

What makes a good counterfactual:
- **Minimal.** It changes as little as possible, so the explanation is focused and clear.
- **Actionable.** It suggests realistic, changeable actions. Telling someone to change their income is more useful than telling them to change their age (which they cannot).
- **Plausible.** The suggested alternative should be a realistic data point, not an impossible combination.

Why they are valuable:
[pro] **Human-friendly and directly actionable** — they tell a person exactly what to do to change the result, which feature-importance scores do not.
[pro] **Model-agnostic** — they work on any black box by probing its inputs and outputs.
[pro] **Well-suited to recourse** — increasingly relevant for fairness and regulation (e.g. explaining credit decisions in a way the applicant can act on).
[con] There can be *many* valid counterfactuals for one case, and choosing among them (which changes to suggest) is itself a judgement.

[why] The contrast with methods like Shapley values is the point. Shapley explains *what drove* the current decision; a counterfactual explains *what would change* it. The first attributes the past; the second offers a path forward — which is often what a person affected by a decision actually wants to know.`
  },
  {
    id: "eval19", cat: "eval", idx: 19,
    q: "How do you evaluate ranking models?",
    a: `Ranking models are judged on **whether they put the most relevant items at the top**, not on getting an absolute score right — so their metrics reward good ordering, especially near the top of the list.

The shift in mindset: for a search or recommendation result, what matters is that the best items come first. A user rarely looks past the first few, so errors at the top cost far more than errors at the bottom. The metrics reflect this **position sensitivity**.

The main metrics:
- **Precision@k / Recall@k.** Of the top $k$ results, what fraction are relevant (precision), and of all relevant items, what fraction made the top $k$ (recall). Simple and interpretable, but they ignore *order within* the top $k$.
- **MAP (Mean Average Precision).** Averages precision across the positions where relevant items appear, rewarding placing relevant items higher. Accounts for order, for binary relevance.
- **MRR (Mean Reciprocal Rank).** The reciprocal of the rank of the *first* relevant result, averaged. Ideal when the user wants one good answer fast (e.g. a question-answering system).
- **NDCG (Normalised Discounted Cumulative Gain).** The most widely used. It handles *graded* relevance (not just yes/no) and applies a *discount* so relevance at lower positions counts less — matching how attention drops down a list. Normalised against the ideal ordering, giving a score in $[0,1]$.

**Evaluation context:** offline, these are computed against labelled relevance judgements; online, ranking quality is confirmed with A/B tests on real engagement (click-through, dwell time).

[why] The unifying principle is **position matters**. General classification metrics treat all errors equally, but in ranking a mistake at position 1 is far worse than at position 50. NDCG, MAP, and MRR all bake in this position-weighting — which is why they, not accuracy, are the right tools for search and recommendation.`
  },
  {
    id: "eval20", cat: "eval", idx: 20,
    q: "Explain the purpose of hyperparameter tuning and how you measure its success.",
    a: `**Hyperparameter tuning** searches for the configuration settings that make a model perform best — the settings you choose *before* training, which the model cannot learn on its own.

The distinction matters: *parameters* are learned from data (a network's weights), while *hyperparameters* are set by you and control *how* learning happens — learning rate, tree depth, number of layers, regularisation strength, $k$ in k-NN. The model cannot tune these itself, yet they strongly shape its performance, so finding good values is essential.

**How the search is done:**
- **Grid search.** Try every combination from a predefined grid. Thorough but explodes combinatorially with more hyperparameters.
- **Random search.** Sample combinations randomly. Often *more efficient* than grid search, because it explores the important dimensions more broadly for the same budget.
- **Bayesian optimisation.** Build a model of how hyperparameters affect performance and use it to choose the most promising next configurations. Efficient when each training run is expensive.

**How success is measured** — and this is the crucial part done correctly:
- Evaluate each configuration with **cross-validation on a validation set**, never on the training set (which would just reward overfitting) and never on the test set (which must stay untouched for the final unbiased estimate).
- Use the **metric that matches your goal** — F1 for imbalanced classification, RMSE for regression, and so on.
- Success is a genuine improvement in that validation metric over the default/baseline configuration, *that then holds up on the held-out test set*. A gain that appears in validation but vanishes on test means you overfit the tuning itself.

[why] The subtle risk to name: tuning too aggressively against the validation set can *overfit to it*, so the reported improvement does not generalise. That is exactly why you keep a final test set untouched — it is the honest check that your tuning found real gains, not lucky configurations. Good tuning improves the validation metric *and* survives the test set.`
  },

  {
    id: "sys1", cat: "sys", idx: 1,
    q: "How would you design a scalable recommendation system for a video platform?",
    a: `A recommendation system at video-platform scale cannot score every video for every user directly, so the standard design splits the work into stages that each shrink the problem.

The catalogue is the reason for this. With millions of videos and millions of users, ranking the full catalogue per request is impossible within a latency budget. The fix is a **two-stage funnel**: a cheap stage narrows millions of candidates down to hundreds, and an expensive stage ranks those few precisely.

**Candidate generation (retrieval)** is the first stage. It quickly pulls a few hundred plausible videos from the millions available, trading precision for speed. In practice this uses embeddings: users and videos are mapped into a shared vector space, and an approximate nearest-neighbour search finds videos close to the user's vector. Collaborative filtering signals and simple heuristics (recent, popular, same creator) feed in here too.

**Ranking** is the second stage. Now that only a few hundred candidates remain, a richer model scores each one using many features — watch history, video metadata, freshness, context — to predict engagement such as watch time or completion. Because it runs on hundreds rather than millions of items, it can afford to be expensive and accurate.

Two engineering layers make this work in production. A **feature store** serves precomputed user and video features consistently to both training and serving. And the system splits into **offline** work (training models, computing embeddings in batch) and **online** work (low-latency serving of the two-stage funnel), so heavy computation never sits in the request path.

[con] Cold start is the main gap: new users and new videos have no interaction history, so retrieval cannot place them. Content features and popularity fallbacks bridge this until behavioural signal accumulates.

[why] The unifying principle is *progressive filtering*: never do expensive work on the full catalogue. Retrieve cheaply to cut the problem down, then rank expensively on what remains. That staged structure is what makes recommendation tractable at scale.`
  },
  {
    id: "sys2", cat: "sys", idx: 2,
    q: "Explain how you would handle the cold start problem in recommendation systems.",
    a: `The cold start problem is the recommender's blind spot: it cannot recommend well for new users or new items because it has no interaction history to learn from. The solution is to lean on information you *do* have until behavioural signal arrives.

The problem has three distinct forms, and each needs its own answer.

**New users** have no history, so collaborative filtering has nothing to work with. Bridge the gap with what you can learn quickly: any signup information (age, location, stated interests), a brief onboarding step that asks for a few preferences, and sensible defaults like popular or trending items. As the user interacts, the system shifts from these fallbacks toward genuine personalisation.

**New items** have never been interacted with, so they cannot be recommended by behaviour alone. Here **content-based** features rescue them: recommend a new item based on its attributes (genre, description, creator) matching users who liked *similar* items. This is why pure collaborative filtering is rarely used alone in production.

**New systems** have no data at all. The early phase relies on non-personalised recommendations (popularity, editorial curation) while logging interactions to bootstrap the models.

The through-line across all three is a **hybrid approach**. Collaborative filtering is powerful once history exists, but helpless without it, so you pair it with content-based methods that work from attributes rather than behaviour. Early on, content and popularity carry the recommendations; as interaction data accumulates, the system leans progressively on collaborative signal.

[why] The core insight is that cold start is a *lack of behavioural data*, so every solution substitutes a different information source — item content, user attributes, or crowd popularity — to cover the gap until behaviour fills it. A production system blends these and shifts the balance automatically as it learns each user and item.`
  },
  {
    id: "sys3", cat: "sys", idx: 3,
    q: "How do you ensure data privacy in machine learning models?",
    a: `Ensuring privacy in ML means protecting personal data across the whole lifecycle, because sensitive information can leak not just from the raw data but from the trained model itself.

That second risk is easy to miss. A model can memorise and expose training examples, so privacy protection has to cover both the data you hold *and* what the model reveals. The defences form layers.

**At the data level**, the first step is to minimise and de-identify. Collect only what you need, then remove or mask direct identifiers through **anonymisation** (stripping names, IDs) and **pseudonymisation** (replacing them with tokens). Care is required, though: anonymisation is fragile, because combining "anonymous" fields can re-identify a person, so it is a starting point rather than a guarantee.

**At the training level**, stronger techniques protect against the model leaking data. **Differential privacy** adds calibrated noise during training so that no single individual's data measurably changes the model's output — giving a mathematical guarantee that one person's presence cannot be detected. **Federated learning** goes further by training across many devices without the raw data ever leaving them; only model updates are shared, so personal data stays local.

**At the access and governance level**, standard security applies: encryption in transit and at rest, strict access controls, and audit logging. Beyond technique, **compliance** frameworks like GDPR impose real obligations — consent, the right to deletion, purpose limitation — that shape what you may collect and keep.

[con] These protections trade off against utility. Differential privacy's noise and federated learning's constraints can reduce model accuracy, so the right level of protection depends on the data's sensitivity.

[why] The organising idea is *defence in depth*: no single method is enough, because privacy can break at collection, in training, or through the model's outputs. You combine data minimisation, training-time guarantees like differential privacy, and governance controls, matching the strength of protection to how sensitive the data actually is.`
  },
  {
    id: "sys4", cat: "sys", idx: 4,
    q: "What techniques do you use to make real-time predictions at scale?",
    a: `Real-time prediction at scale means returning a model's answer within milliseconds under heavy traffic, and the techniques all share one goal: keep expensive work out of the request path.

The constraint is latency under load. A user waiting on a recommendation or a fraud check needs an answer almost instantly, and the system must sustain that for many requests at once. Everything below serves that constraint.

The first move is to **precompute whatever you can**. Anything not dependent on the live request — user embeddings, aggregated features, even cached recommendations for common cases — is computed *offline* in batch and stored ahead of time. At request time the system looks up these ready values instead of calculating them, which removes the heaviest work from the latency budget.

A **feature store** supports this by serving those precomputed features with low latency, while guaranteeing that serving uses the same feature definitions as training, so the model sees consistent inputs.

The model itself often needs to be made **cheaper to run**. Techniques like **quantisation** (using lower-precision numbers), **distillation** (training a small model to mimic a large one), and **pruning** shrink a model so inference is faster, trading a little accuracy for a large speed gain.

Around the model, standard systems engineering carries the load: **horizontal scaling** (many model replicas behind a load balancer), **caching** of frequent predictions, and efficient serving infrastructure with hardware suited to the model.

[con] These techniques trade off against each other. Precomputation reduces freshness (cached values can go stale), and model compression reduces accuracy, so each choice balances speed against quality or recency.

[why] The unifying principle is that low latency comes from *doing less at request time*. You precompute, cache, and compress so that serving a prediction is mostly lookups and a lightweight forward pass, then scale that horizontally to handle volume. Heavy computation belongs offline, never in the path of a waiting user.`
  },
  {
    id: "sys5", cat: "sys", idx: 5,
    q: "How would you monitor for model drift in production?",
    a: `Monitoring for drift means watching whether the world has shifted away from the data a model was trained on, because a model frozen at training time silently degrades as reality moves on. The challenge is that this decay usually happens *before* you can measure it directly.

The reason for the challenge is delayed labels. You often learn the true outcome long after the prediction — whether a loan defaulted, whether a flagged transaction was fraud — so you cannot rely on measured accuracy alone to catch problems in time. This forces a distinction between two kinds of signals.

**Leading indicators** warn you early, without needing labels. The most important is **data drift**: comparing the live input distribution against the training distribution. If the features the model sees today look statistically different from what it learned on, performance is likely to suffer soon. You detect this with statistical tests — the **Kolmogorov–Smirnov test** for comparing distributions, or the **Population Stability Index (PSI)** for tracking how much a feature has shifted. **Prediction drift** is a second leading signal: if the distribution of the model's *outputs* changes sharply — say the fraction of positive predictions doubles — something has changed even before you know the true labels.

**Lagging indicators** confirm the damage once labels arrive. Here you compute the actual performance metrics — accuracy, AUC, error rates — against the training baseline, and alert on a significant drop.

Two practical layers complete the picture. **Data quality monitoring** catches upstream pipeline breakages (nulls, schema changes) that masquerade as drift, and are in fact the most common real failure. And every signal needs a **threshold and a response**: an alert that triggers investigation, retraining, or rollback, decided in advance.

[why] The core idea is to catch decay *early*, using leading indicators that need no labels, rather than waiting for the lagging performance metrics that confirm harm only after it has occurred. Data and prediction drift are the early-warning system; measured performance is the confirmation. Monitoring both, with a defined response, is what keeps a static model reliable in a changing world.`
  },
  {
    id: "sys6", cat: "sys", idx: 6,
    q: "How do you decide when to retrain a machine learning model?",
    a: `Deciding when to retrain balances the cost of retraining against the cost of a decaying model, and the sensible approach combines a regular schedule with triggers that react to real problems.

The need arises because models go stale. The world drifts away from the training data, so performance erodes over time — but retraining costs compute, engineering effort, and risk, so you cannot do it constantly. The question is *when* the decay justifies the cost.

Three strategies answer this, and they work best together.

**Scheduled retraining** runs on a fixed cadence — daily, weekly, monthly — chosen to match how fast the domain changes. A fast-moving setting like news or fraud may need daily retraining; a stable one may need it only quarterly. It is simple and predictable, but blind: it retrains whether or not anything has changed, which can be wasteful or too slow.

**Trigger-based retraining** reacts to evidence, which makes it more responsive. You retrain when monitoring signals a problem: a measured **performance drop** below a threshold once labels arrive, or a **drift alert** when the input or prediction distribution shifts significantly. This ties retraining to actual need rather than the calendar.

**Data-volume triggers** retrain once enough new labelled data has accumulated to meaningfully improve the model.

In practice you combine them: a baseline schedule as a safety net, plus drift and performance triggers that force an earlier retrain when the data says something has changed.

[con] Retraining is not free of risk. A new model can be *worse* — trained on bad recent data or a transient anomaly — so retraining must be paired with evaluation against the current model and a safe rollout (canary or shadow) before full deployment.

[why] The deciding principle is to retrain when the *benefit outweighs the cost and risk*. A schedule guards against slow, silent decay; triggers catch sudden shifts; and both must gate the new model through validation, because retraining is only worthwhile if the replacement is genuinely better.`
  },
  {
    id: "sys7", cat: "sys", idx: 7,
    q: "What are feature stores, and how do they fit into an ML pipeline?",
    a: `A feature store is a central system for managing the features a model uses, and it exists to solve a specific, damaging problem: keeping the features identical between training and serving.

That problem is **training–serving skew**. A model is trained on features computed one way, in batch, but at serving time those same features must be computed again, live. If the two computations differ even slightly — a different aggregation window, a subtle code difference — the model receives inputs at serving time that do not match what it learned on, and performance quietly degrades. A feature store prevents this by defining each feature *once* and serving it to both stages from a single source.

It does this through two coordinated stores. An **offline store** holds large volumes of historical feature values, used to build training datasets. An **online store** holds the latest feature values and serves them with low latency at prediction time. Because both are populated from the same feature definitions, training and serving see consistent values by construction.

Beyond consistency, a feature store adds three things a mature pipeline needs. It enables **reuse**: a feature engineered once (say "user's average order value over 30 days") is available to every team and model, rather than being rebuilt repeatedly. It provides **point-in-time correctness**, assembling training data as features *were* at each historical moment, which prevents the data leakage of using future values. And it centralises **governance** — versioning, documentation, and monitoring of features in one place.

Within the pipeline, it sits between raw data and the model: data flows in, features are computed and stored, and both the training process and the live serving system draw their features from it.

[why] The essential idea is a *single source of truth for features*. By computing each feature once and serving it consistently to training and inference, a feature store eliminates training–serving skew, enables reuse across teams, and guards against leakage — turning ad hoc feature engineering into managed infrastructure.`
  },
  {
    id: "sys8", cat: "sys", idx: 8,
    q: "How do you design an ML system to operate on edge devices?",
    a: `Designing ML for edge devices — phones, cameras, sensors — means running models where compute, memory, and power are tightly limited, so the whole design bends toward making the model small and cheap to run locally.

The reason to run on the edge at all is what shapes the constraints. You move inference onto the device to get **low latency** (no network round trip), to work **offline**, to preserve **privacy** (data never leaves the device), and to save bandwidth. But the device has a fraction of a server's resources, so the central task is fitting a capable model into a small footprint.

**Model compression** does most of the work. Three techniques recur. **Quantisation** stores and computes weights in lower precision (say 8-bit integers instead of 32-bit floats), shrinking the model and speeding inference with minor accuracy loss. **Pruning** removes weights or neurons that contribute little, cutting size directly. **Knowledge distillation** trains a small "student" model to mimic a large "teacher", capturing much of its capability at a fraction of the size.

**Efficient architectures** help from the start: models designed for constrained hardware (such as MobileNet's efficient convolutions) rather than compressed afterwards.

**The right runtime** matters too. Specialised frameworks — TensorFlow Lite, Core ML, ONNX Runtime — optimise models for on-device execution and target the device's hardware accelerators.

Finally, the **split between edge and cloud** is a design decision. Simple, latency-sensitive inference runs on the device; heavier work, and training, stays in the cloud. Models are trained centrally and *deployed* to devices, with updating and versioning across many devices being its own challenge.

[con] Every choice trades accuracy or capability for efficiency, and updating models across a fleet of devices is harder than updating a single server.

[why] The unifying constraint is *scarce local resources*. Edge ML is the discipline of compressing and adapting a model — through quantisation, pruning, distillation, and efficient design — until it runs within a device's limits, while deciding what to keep on-device and what to leave in the cloud.`
  },
  {
    id: "sys9", cat: "sys", idx: 9,
    q: "Explain the trade-offs between batch and online learning in production systems.",
    a: `The choice between batch and online learning comes down to how quickly the model must adapt versus how much stability and control you want, and the two sit at opposite ends of that trade-off.

The distinction is in *when* the model learns. **Batch learning** trains on a complete, fixed dataset, then freezes the model for deployment; to incorporate new data, you retrain from scratch. **Online learning** updates the model incrementally as each new example arrives, so it never stops adapting.

That difference drives every trade-off.

Batch learning's strength is **stability and control**. Because training is a discrete, repeatable event on a known dataset, you can validate the model thoroughly, reproduce results, and roll back cleanly if something is wrong. This makes it the safe default for most problems.
[con] Its weakness is **staleness**: between retrains, the model is frozen while the world moves on, so it adapts slowly to change.

Online learning's strength is **adaptivity**. It responds immediately to new patterns, which is essential when data streams continuously and the pattern *drifts* — real-time bidding, fraud, trending content — or when the dataset is simply too large to train on all at once.
[con] Its weakness is **fragility and difficulty of control**. A burst of bad, noisy, or adversarial data updates the live model instantly, degrading it in real time with no gate. It is harder to test, harder to reproduce, and demands careful monitoring and guardrails.

Most production systems resolve this with a middle path: **frequent batch retraining**. Retraining daily or hourly captures much of online learning's freshness while keeping batch learning's stability and validation, which is why true online learning is reserved for cases that genuinely need instant adaptation.

[why] The core trade-off is *adaptivity versus control*. Online learning adapts fastest but is riskiest to operate; batch learning is stable and testable but lags behind change. Choose online only when the pattern shifts fast enough to demand it, and otherwise prefer batch — often frequent batch — for the safety of a controlled, validated release.`
  },
  {
    id: "sys10", cat: "sys", idx: 10,
    q: "How would you implement a multi-armed bandit system for dynamic content recommendations?",
    a: `A multi-armed bandit is a way to recommend content that *learns as it goes*, balancing showing what already works against testing what might work better — and it does this continuously, unlike a fixed A/B test.

The name comes from an analogy. Imagine a row of slot machines ("one-armed bandits"), each with an unknown payout rate. You want to maximise winnings, but you only learn a machine's rate by playing it. Every pull forces a choice: play the machine that has paid best so far, or try an uncertain one that might pay better. Recommending content is the same problem — each content item is an "arm", showing it is a "pull", and a click or conversion is the "reward".

This surfaces the central tension, the **exploration–exploitation trade-off**. *Exploitation* means showing the content with the best-known performance, to earn rewards now. *Exploration* means showing less-certain content, to learn whether it is actually better. Pure exploitation gets stuck on a locally good option and never discovers better ones; pure exploration wastes traffic on poor content. A bandit balances the two.

Several algorithms strike that balance. **Epsilon-greedy** exploits the best arm most of the time but explores a random arm a small fraction $\\epsilon$ of the time — simple, though its exploration is undirected. **Upper Confidence Bound (UCB)** is smarter: it favours arms with high estimated reward *or* high uncertainty, so it explores options it knows least about. **Thompson sampling** takes a Bayesian approach, sampling from each arm's estimated reward distribution and picking the winner, which naturally explores uncertain arms more.

**Contextual bandits** extend this to personalisation: the choice depends on context (the user's features), so the system learns which content suits which kind of user, not just which content is best overall — exactly what recommendation needs.

[pro] Compared with a fixed A/B test, a bandit shifts traffic toward winners *during* the experiment, so it wastes less exposure on poor options and adapts continuously.
[con] It is more complex to implement and reason about, and can under-explore if misconfigured.

[why] The defining idea is *learning while earning*. A bandit does not separate testing from serving the way an A/B test does; it continuously balances exploiting known-good content against exploring uncertain content, and in its contextual form it personalises that balance to each user — which makes it well suited to recommendations that must adapt in real time.`
  },
  {
    id: "sys11", cat: "sys", idx: 11,
    q: "What strategies would you use to improve the latency of a deployed model?",
    a: `Improving a deployed model's latency means attacking every stage between the request arriving and the answer returning, since the delay a user feels is the sum of all of them.

It helps to see latency as a pipeline: fetching features, running the model, and the serving infrastructure around both. Each stage offers different levers.

**Make the model itself faster to run.** A large model is often the bottleneck, so shrink it. **Quantisation** computes in lower precision (8-bit integers instead of 32-bit floats), which speeds inference with minor accuracy loss. **Distillation** trains a small model to mimic a large one, keeping much of the accuracy at a fraction of the cost. **Pruning** removes low-value weights. Together these cut the core computation.

**Remove work from the request path.** The fastest computation is one you already did. **Precompute** whatever does not depend on the live request — embeddings, aggregated features — offline, and look them up at serving time. **Cache** frequent predictions so repeated queries return instantly instead of re-running the model.

**Speed up feature retrieval.** Features often must be fetched at request time, and a slow lookup adds directly to latency. A low-latency **online feature store** and fast data stores keep this step short.

**Optimise the serving infrastructure.** Use hardware suited to the model (GPUs for large neural nets), an optimised serving runtime (such as ONNX Runtime or TensorRT), and **batching** of concurrent requests to use hardware efficiently. Placing servers closer to users cuts network time.

[con] Several of these trade against other goals: compression trades a little accuracy for speed, and caching or precomputation trades freshness, since stored values can go stale.

[why] The organising idea is to *reduce work at request time and make the remaining work cheaper*. Compress the model so its computation is lighter, precompute and cache so less happens live, and tune the infrastructure so what remains runs fast — attacking the whole pipeline, because the user feels the total, not any single stage.`
  },
  {
    id: "sys12", cat: "sys", idx: 12,
    q: "What is federated learning, and how is it applied in real-world scenarios?",
    a: `Federated learning trains a shared model across many devices *without collecting their data centrally* — the data stays on each device, and only model updates are shared. It exists to let you learn from data too private or too distributed to gather in one place.

The ordinary approach breaks down when data cannot move. Normally you pool everyone's data on a server and train there, but personal data on phones or medical records in separate hospitals often *cannot* be centralised, for privacy or regulatory reasons. Federated learning inverts the usual flow: instead of bringing the data to the model, it brings the model to the data.

The training loop makes this concrete. A central server holds a global model and sends a copy to participating devices. Each device trains that copy *locally* on its own data, producing an update. The devices send only these updates — not the raw data — back to the server, which *aggregates* them (typically by averaging) into an improved global model. The cycle repeats, and the shared model steadily improves while every device's data never leaves it.

The payoff is privacy by design: because raw data stays local, the central server never sees it, which sidesteps the risk and burden of holding sensitive information. This is often strengthened by adding **differential privacy** to the updates, so even the shared updates cannot be reverse-engineered to expose individual data.

Real-world uses follow directly from this. Mobile keyboards learn to predict the next word from millions of phones without uploading anyone's typing. Hospitals collaboratively train diagnostic models across institutions without sharing patient records. Any setting with sensitive, siloed data across many owners fits the pattern.

[con] It is harder than centralised training. Devices have non-identical data distributions and varying reliability, communication is a bottleneck, and coordinating many participants adds real complexity.

[why] The defining principle is *learning from data without moving it*. By sending the model to the data and sharing only updates, federated learning trains on information that privacy or regulation forbids centralising — which is exactly why it suits phones, hospitals, and any domain where the data cannot leave home.`
  },
  {
    id: "sys13", cat: "sys", idx: 13,
    q: "How would you deploy and version machine learning models in a CI/CD pipeline?",
    a: `Deploying and versioning ML models in CI/CD extends normal software automation to cover something ordinary code does not have: the model and the data it was trained on. The goal is releases that are automated, tested, and reversible.

The starting point is standard CI/CD, where code changes trigger an automated pipeline that tests and deploys them. ML adds a complication — a model's behaviour depends not just on code but on the training data and the trained artefact — so the pipeline and its versioning must track all three.

**Versioning** therefore covers more than code. You version the **code** (in Git, as usual), but also the **data** (with tools like DVC, so a training set can be reproduced exactly) and the **model artefact** itself (in a model registry such as MLflow, which stores each trained model with its metrics and lineage). Only by versioning all three can you reproduce or roll back to an exact past state — the same code, data, *and* model.

**The pipeline** then automates the path from change to production. When code or data changes, it retrains or rebuilds the model, runs tests, and if they pass, deploys. The tests are where ML differs most: beyond ordinary unit tests, the pipeline **validates the model** — checking it meets a performance threshold on a held-out set *before* it can ship, so a worse model never reaches production automatically.

**Safe deployment** guards the release itself. Rather than switching all traffic at once, you roll out gradually. **Canary deployment** sends a small fraction of traffic to the new model and watches it before ramping up. **Shadow deployment** runs the new model alongside the old on real traffic without serving its results, so you can compare them risk-free. Either way, a versioned artefact makes **rollback** immediate if the new model misbehaves.

[why] The essential idea is *reproducible, gated, reversible releases* for models. You version code, data, and model together so any state can be rebuilt; you gate deployment on automated model validation so quality cannot regress silently; and you roll out gradually with canary or shadow so a bad model is caught before it does harm and undone at once if it slips through.`
  },
  {
    id: "sys14", cat: "sys", idx: 14,
    q: "How do you ensure reproducibility in machine learning experiments?",
    a: `Reproducibility means being able to run an experiment again and get the same result, which matters because ML has more moving parts than ordinary code — and if you cannot reproduce a model, you cannot reliably debug it, audit it, or improve on it.

The difficulty is that a model's output depends on a long chain of inputs, and a change in *any* of them changes the result. Ensuring reproducibility is the discipline of pinning down every link in that chain.

**Version the code**, first and obviously, in Git — including the exact preprocessing and training scripts, not just the model definition.

**Version the data.** This is the link people forget. A model trained on a different snapshot of the data is a different model, so the dataset must be versioned too (with a tool like DVC or a dataset hash), letting you tie each experiment to the exact data it used.

**Control randomness.** ML is full of stochastic steps — weight initialisation, data shuffling, dropout, augmentation. Left free, they make every run differ. Setting **random seeds** for every library involved makes these steps deterministic and repeatable.

**Capture the environment.** Results can shift with a different library version or hardware. Pinning dependencies (a locked requirements file) and containerising with **Docker** freezes the software environment, so the same code runs the same way elsewhere.

**Track experiments.** Tools like MLflow or Weights & Biases log each run's hyperparameters, code version, data version, metrics, and resulting model. This record ties every result to the exact configuration that produced it, so any experiment can be located and rerun.

[con] Perfect reproducibility can be elusive — some GPU operations are non-deterministic, and full determinism occasionally costs performance — but pinning code, data, seeds, environment, and configuration gets you the reproducibility that matters in practice.

[why] The organising principle is that a result is only reproducible if *everything that shaped it* is recorded and fixed: code, data, randomness, environment, and configuration. Track and pin all five, and an experiment becomes a repeatable, auditable fact rather than a one-off outcome you cannot explain or trust.`
  },
  {
    id: "sys15", cat: "sys", idx: 15,
    q: "How do you design an architecture for a fraud detection system?",
    a: `A fraud detection system must catch fraudulent transactions in real time, against an adversary who adapts, while almost every transaction is legitimate — and that combination of constraints shapes the whole architecture.

Three properties define the problem. Decisions must be **fast** (a payment cannot wait), fraud is **rare** (severe class imbalance), and fraudsters **change tactics** (the patterns drift). Each pushes the design in a particular direction.

**A layered detection strategy** balances speed against sophistication. A first layer of fast **rules** catches known fraud patterns instantly and cheaply (impossible-travel, blocked cards). Behind it, an **ML model** scores the subtler cases that rules miss, learning patterns humans would not hand-code. Combining them gives both immediate coverage of known fraud and adaptive detection of new fraud.

**Real-time scoring** meets the speed constraint. Features must be available instantly, so a **feature store** serves precomputed signals — the account's recent behaviour, historical velocity — with low latency, and the model returns a risk score within the transaction's tight time budget. Heavy computation is precomputed offline; only the fast scoring happens in the request path.

**Handling imbalance** is essential because fraud may be well under 1% of transactions. Accuracy is meaningless here (predicting "legitimate" always scores 99%+), so you evaluate with **precision, recall, and precision–recall AUC**, and train with techniques for imbalance (resampling, class weighting). The **cost asymmetry** matters too: a missed fraud and a false alarm have very different costs, so the decision threshold is tuned to that balance rather than left at a default.

**Adapting to change** answers the drifting adversary. The system needs **drift monitoring** and regular **retraining**, because fraudsters evolve and a static model decays quickly. A feedback loop that feeds confirmed fraud back into training keeps the model current.

[con] A central tension runs through it: catch more fraud (high recall) and you raise false alarms that frustrate genuine customers (lower precision). Where you set that balance is a business decision about the relative cost of each error.

[why] The architecture follows from the constraints: layered rules-plus-ML for speed and adaptivity, real-time scoring backed by a feature store for latency, imbalance-aware training and metrics because fraud is rare, and drift monitoring with retraining because the adversary keeps changing. Fraud detection is fast, imbalanced, cost-sensitive, and adversarial — and each of those words names a design decision.`
  },
  {
    id: "sys16", cat: "sys", idx: 16,
    q: "What is the role of synthetic data, and how would you generate it?",
    a: `Synthetic data is artificially generated data that mimics the statistical properties of real data, and it earns its place whenever real data is missing, sensitive, or dangerously imbalanced.

Three problems motivate it, and each explains a different use. Real data may be **scarce** (rare events, a new product with no history). It may be **private** (medical or financial records you cannot freely use or share). And it may be **imbalanced** (very few fraud or defect examples to learn from). Synthetic data addresses all three by manufacturing realistic examples where real ones fall short.

How you generate it depends on how sophisticated the data must be.

**Simple statistical methods** work for straightforward cases. **SMOTE**, for instance, tackles class imbalance by creating new minority-class examples that interpolate between existing ones, giving a classifier more of the rare class to learn from. Sampling from fitted distributions works when you understand the data's structure.

**Simulation** suits domains with known rules. A physics engine or a game environment generates labelled data for robotics or autonomous driving, producing scenarios — including rare, dangerous ones — that would be costly or unsafe to collect in reality.

**Generative models** handle complex, high-dimensional data. **GANs** and **VAEs** learn the distribution of real data and sample new examples from it — synthetic faces, medical images, or tabular records that resemble real ones without copying any individual. This is especially valuable for privacy: a generative model trained on sensitive records can produce a shareable synthetic dataset that preserves statistical patterns while containing no real person's data.

[con] The central risk is **fidelity**. Synthetic data is only as useful as it is realistic; if it misses subtle real-world patterns or amplifies the biases of its source, a model trained on it will fail on real data. It supplements real data far more safely than it replaces it.

[why] The organising idea is that synthetic data *substitutes for real data where real data cannot serve* — too scarce, too private, or too imbalanced. You match the generation method to the complexity: statistical methods for simple gaps, simulation for rule-based domains, generative models for rich data — always weighing whether the synthetic data is faithful enough to trust.`
  },
  {
    id: "sys17", cat: "sys", idx: 17,
    q: "Explain the difference between feature pipelines and data pipelines.",
    a: `The difference is one of purpose and position: a data pipeline moves and prepares raw data for general use, while a feature pipeline transforms that prepared data into the specific features a model consumes. One feeds the other.

A **data pipeline** is the general-purpose plumbing of data infrastructure. It handles **ETL/ELT** — extracting data from sources, transforming it into a clean and consistent form, and loading it into a store like a data warehouse. Its job is broad: get raw data from where it is produced to where it can be used, cleaned and reliable, serving analytics, reporting, and machine learning alike. It is not ML-specific; it is the foundation any data consumer draws on.

A **feature pipeline** sits downstream and is ML-specific. It takes the clean data a data pipeline has prepared and applies the transformations that turn it into **model features** — aggregations ("average purchase over 30 days"), encodings, scaling, and derived signals. Its output is not general-purpose data but the exact inputs a model expects, typically written to a **feature store** so both training and serving draw the same features consistently.

The relationship is sequential and layered. Raw data enters the **data pipeline**, which cleans and centralises it; the **feature pipeline** then reads that clean data and computes features for models. So a data pipeline serves *everyone* who needs data, while a feature pipeline serves *models* specifically — and it depends on the data pipeline having done its work first.

[why] The distinction matters because conflating them creates problems: feature logic buried inside general data pipelines gets duplicated and drifts between training and serving. Separating them gives a clean layering — general data preparation as a shared foundation, feature engineering as a managed, ML-specific layer on top — which is what keeps features consistent, reusable, and free of training–serving skew.`
  },
  {
    id: "sys18", cat: "sys", idx: 18,
    q: "How would you implement explainability in a black-box model like a neural network?",
    a: `Explaining a black-box model means recovering *why* it made a decision when its internal workings are too complex to read directly — and since you usually cannot change the model, the standard approach is to probe it from the outside with post-hoc methods.

The problem is opacity. A neural network's decision emerges from millions of interacting weights, so you cannot simply inspect it the way you read a linear model's coefficients. Instead, **post-hoc explainability** treats the model as a black box and infers its reasoning by studying how its outputs respond to its inputs. These methods divide into local and global explanations.

**Local methods** explain a *single* prediction — why *this* input got *this* output. **LIME** does this by perturbing the input slightly many times, seeing how the prediction changes, and fitting a simple interpretable model to that local behaviour, which approximates what the black box is doing *around that one point*. **SHAP**, grounded in Shapley values from game theory, fairly attributes a prediction to each feature, showing how much each pushed the output up or down, with the attributions summing exactly to the prediction. For images, **saliency maps** highlight which pixels most influenced the output.

**Global methods** explain the model's *overall* behaviour. **Feature importance** ranks which features matter most across many predictions (SHAP values averaged over a dataset give this). **Partial dependence plots** show how the prediction changes as one feature varies while others are held average, revealing the model's general relationship with that feature.

Two complementary framings round this out. **Counterfactual explanations** answer "what would need to change for a different decision?", which is often the most actionable form for an affected person. And where explainability is critical, choosing an **inherently interpretable model** from the start (a linear model or a tree) may beat explaining a black box after the fact.

[con] Post-hoc explanations are *approximations* of the model's reasoning, not its literal logic, so they can mislead if over-trusted — a risk worth stating plainly when decisions carry weight.

[why] The core idea is that when a model is too complex to read from the inside, you explain it *from the outside* — perturbing inputs and attributing outputs with tools like LIME and SHAP, locally for individual decisions and globally for overall behaviour. These recover a usable account of the model's reasoning, provided you remember they approximate it rather than reveal it exactly.`
  },
  {
    id: "sys19", cat: "sys", idx: 19,
    q: "How do you prioritize features for an MVP of an ML product?",
    a: `Prioritising features for an ML MVP means being ruthless about what proves the product's core value, because an MVP exists to *test the central hypothesis* with the least effort — not to build a complete system.

The mindset shift is the starting point. An MVP is a learning tool: its job is to validate whether the product solves a real problem for users, as fast as possible. That purpose is the lens for every prioritisation decision — a feature earns its place only if it helps test that core value.

**Start from the core value proposition.** Identify the single most important thing the product must do, and build only what delivers it. If the product recommends items, the MVP needs *working recommendations*, not a polished profile page or advanced filters. Everything not essential to the core loop is deferred.

**Use impact-versus-effort to rank.** For each candidate feature, weigh how much it contributes to the core value against how much it costs to build. High-impact, low-effort features come first; high-effort features that do not test the core hypothesis wait. A frameworks like MoSCoW (Must-have, Should-have, Could-have, Won't-have) formalises this sorting.

**Apply ML-specific judgement**, which general product advice misses. Start with the **simplest model that could work** — often a heuristic or a basic model, not a deep neural network — because it is faster to build and sets a baseline you must beat. Prioritise features (in the data sense) with the **strongest predictive signal for the least data complexity**. And critically, check that the **data to support a feature actually exists and is accessible**; a high-value feature you cannot get clean data for is not viable for an MVP.

**Weigh feasibility and risk.** Prefer features that reduce the biggest uncertainties early, so you learn whether the hard parts are even possible before investing further.

[why] The organising principle is that an MVP *maximises learning per unit of effort*. You build only what proves the core value, rank by impact against effort, choose the simplest model and the most accessible high-signal data, and defer everything else — because the goal is not a finished product but the fastest honest test of whether the product is worth finishing.`
  },
  {
    id: "sys20", cat: "sys", idx: 20,
    q: "What challenges have you encountered in deploying ML systems, and how did you overcome them?",
    a: `The honest theme of ML deployment is that the model is the easy part; the hard part is everything around it — getting it into production reliably and keeping it working as the world changes. A few challenges recur, and each has a standard line of defence.

**Training–serving skew** is the first. A model that scored well in training can fail in production because features are computed differently in the two settings — a subtly different aggregation window or code path. The fix is a **feature store** that defines each feature once and serves it consistently to both training and serving, so the model sees identical inputs in both.

**Model drift** is the deepest challenge. A deployed model is frozen, but the world drifts away from its training data, so performance silently decays — and often you cannot measure it directly because labels arrive late. The defence is **monitoring leading indicators** (data and prediction drift, which need no labels) alongside lagging performance metrics, with **retraining** triggered when drift or a performance drop crosses a threshold.

**Latency and scale** press whenever inference must be fast under load. A large model or a slow feature lookup blows the latency budget. The remedies are to **precompute and cache** what does not depend on the live request, **compress the model** (quantisation, distillation), and **scale horizontally** behind a load balancer — keeping heavy work out of the request path.

**Silent failures** are the trap unique to ML. Unlike ordinary software, a broken model does not throw an error; it returns confident, wrong answers. Upstream data-quality issues — nulls, schema changes, stale features — are a common cause and are invisible unless watched. The defence is **data-quality monitoring** and validation checks in the pipeline.

**Reproducibility and safe rollout** underpin the rest. Versioning **code, data, and model** together makes any state reproducible and reversible, and **canary or shadow deployment** catches a bad model on a slice of traffic before it reaches everyone.

[why] The unifying lesson is that deploying ML is a *systems and operations* problem more than a modelling one. The model is one component; the surrounding concerns — consistent features, drift monitoring and retraining, latency engineering, data-quality checks, and reproducible, gated rollouts — are what determine whether it actually works in production and keeps working. Anticipating these, rather than treating deployment as an afterthought, is what separates a model that demos well from one that survives contact with the real world.`
  },

  // ============ LLMs & GENERATIVE AI ============
  {
    id: "llm1", cat: "llm", idx: 1,
    q: "What is a large language model, and how does it work at a high level?",
    a: `A **large language model (LLM)** is a neural network trained on enormous amounts of text to predict the next piece of text, and from that single skill a surprising range of language ability emerges.

At its core it does one thing: given a sequence of text, it predicts what comes next. You can picture it as a vastly more capable autocomplete. Shown "The capital of France is", it assigns a high probability to "Paris". It learned these probabilities by reading a large fraction of the written internet during training, adjusting billions of internal parameters until its predictions matched the real text.

The reason this simple objective produces something powerful is that predicting the next word *well* forces the model to learn far more than surface patterns. To finish "The capital of France is" it needs facts; to finish a line of an argument it needs a grasp of logic; to continue a story it needs some model of characters and events. Squeezing the world's text through a next-word bottleneck pushes the model to internalise grammar, facts, and reasoning patterns, because all of those help it predict better.

Generation then works by repetition. The model predicts the next token, appends it to the input, predicts again, and continues — building the response one token at a time. This step-by-step production from left to right is called *autoregressive* generation.

[why] The one idea to carry into an interview: an LLM is fundamentally a *next-token predictor* trained at scale, and its apparent understanding is a by-product of doing that prediction well across a huge corpus. Everything else — reasoning, answering, translating — is that one capability applied in context.`
  },
  {
    id: "llm2", cat: "llm", idx: 2,
    q: "What is tokenization, and why can't an LLM read raw text directly?",
    a: `**Tokenization** is the step that breaks text into small units called *tokens*, which are then turned into numbers the model can process.

The need for it starts from a basic fact: a neural network operates on numbers, not letters. It cannot ingest the word "cat" as characters; it needs a numerical representation. Tokenization bridges that gap by splitting text into tokens and mapping each to an integer ID, which the model then looks up as a vector.

The interesting question is *what* a token should be. Whole words seem natural, but a word-level vocabulary would be enormous and would still fail on any word it had never seen. Single characters avoid that but make sequences very long and strip away meaning. Modern LLMs take the middle path with **subword tokenization**, using methods like Byte-Pair Encoding (BPE), which starts from characters and repeatedly merges the most frequent adjacent pairs into larger units. Common words become single tokens, while rare words split into meaningful pieces — "tokenization" might become "token" and "ization".

This subword approach solves two problems at once. It keeps the vocabulary a manageable size, and it can represent *any* input, including words never seen in training, by falling back on smaller pieces. Nothing is truly out-of-vocabulary.

[why] Two practical consequences matter in interviews. First, tokens are not words, so token counts and word counts differ — which is why API costs and context limits are measured in tokens. Second, tokenization choices affect how efficiently text is represented, and quirks in it explain odd model behaviours, such as struggling to spell or count characters, since the model sees chunks rather than letters.`
  },
  {
    id: "llm3", cat: "llm", idx: 3,
    q: "What are embeddings in an LLM, and what do they capture?",
    a: `An **embedding** is a dense vector of numbers that represents a token's meaning, and it is how the model turns a discrete token ID into something it can reason with.

Recall that tokenization gives each token an integer ID, but an ID is just an arbitrary label — ID 500 is no closer in meaning to ID 501 than to ID 9000. A raw ID carries no notion of similarity, so the model's first internal step is to replace each ID with a learned embedding: a vector of, say, several thousand numbers, pulled from a lookup table that is trained along with the rest of the model.

What makes embeddings powerful is that training arranges them so *meaning becomes geometry*. Tokens with similar meanings end up with similar vectors, close together in the embedding space, while unrelated tokens sit far apart. The space even encodes relationships as directions: the classic illustration is that the vector arithmetic "king" minus "man" plus "woman" lands near "queen", because the embedding has captured a gender direction and a royalty direction separately.

This matters because it gives the model a meaningful starting representation. Instead of manipulating arbitrary symbols, it works in a space where distance means similarity and directions mean relationships, which is exactly the structure the later layers need to detect patterns and predict the next token.

[why] The key distinction to hold: a *token ID* is an arbitrary index, while an *embedding* is a learned, meaningful vector. Embeddings are also the basis of retrieval systems and RAG, where you embed text and compare vectors to find semantically similar passages — the same "meaning as geometry" idea applied outside the model.`
  },
  {
    id: "llm4", cat: "llm", idx: 4,
    q: "Explain the transformer architecture at a high level.",
    a: `The **transformer** is the neural network architecture behind modern LLMs, and its defining move is processing an entire sequence at once using attention, rather than reading it word by word.

To see why that matters, consider what came before. Earlier sequence models (RNNs, LSTMs) read text one token at a time, carrying a running memory forward. That made them inherently slow, since each step waited on the last, and forgetful over long distances, since early information faded as it was passed along. The transformer discards this step-by-step recurrence entirely.

Instead, it takes the whole sequence together and lets every token directly consult every other token through a mechanism called **self-attention**. When processing a given word, the model can look at all the other words and weigh how relevant each is, no matter how far away. This is the heart of the architecture: it relates any two positions in a single step.

Around that core, a transformer stacks a few repeating pieces. Token embeddings enter with **positional encodings** added so order is known. Each layer then applies **self-attention** (gather context from the whole sequence) followed by a **feed-forward network** (process each position), with residual connections and normalisation to keep training stable. Stacking many such layers lets the model build up from surface patterns to abstract meaning.

[why] Two properties explain why transformers won. Because the whole sequence is processed in parallel rather than in sequence, training is far faster and scales to huge datasets. And because any token can attend directly to any other, long-range dependencies are captured cleanly. Those two advantages — parallelism and direct long-range connections — are what made training today's massive LLMs feasible.`
  },
  {
    id: "llm5", cat: "llm", idx: 5,
    q: "How does self-attention work, and why is it scaled?",
    a: `**Self-attention** lets each token build its representation by pulling in information from every other token, weighted by relevance. It is the mechanism that gives transformers their context awareness.

The idea rests on three vectors derived from each token's embedding: a **query**, a **key**, and a **value**. A useful analogy is a search: the query is what a token is looking for, each key advertises what a token offers, and the value is the actual content it contributes. A token finds relevant context by matching its query against every other token's key.

The computation follows directly. For a token, its query is compared against every key by a dot product, producing a relevance score for each other token. Those scores are normalised with softmax into weights that sum to one, and the token's output is the weighted sum of all the values. So a token ends up as a blend of the tokens it found most relevant. Written compactly for all tokens at once:
$$\\text{Attention}(Q, K, V) = \\text{softmax}\\!\\left(\\frac{QK^\\top}{\\sqrt{d_k}}\\right)V$$

The **scaling** by $\\sqrt{d_k}$, where $d_k$ is the dimension of the key vectors, is the detail worth understanding. The dot products $QK^\\top$ grow larger as the vector dimension increases, simply because you are summing over more terms. Left unscaled, these large scores push the softmax into a region where one weight is near 1 and the rest near 0. In that saturated region the softmax gradient is almost flat, so learning stalls. Dividing by $\\sqrt{d_k}$ keeps the scores in a moderate range, so the softmax stays sensitive and gradients flow well during training.

[why] The essence: self-attention is a soft, weighted lookup where each token retrieves context from the whole sequence via query-key matching. The $\\sqrt{d_k}$ scaling is a small but necessary fix that stops the dot products from growing so large that training breaks — which is why the mechanism is called *scaled* dot-product attention.`
  },
  {
    id: "llm6", cat: "llm", idx: 6,
    q: "What is multi-head attention, and why use several heads?",
    a: `**Multi-head attention** runs several self-attention operations in parallel, each with its own learned projections, then combines their results. It exists because one attention operation can only capture one kind of relationship at a time.

Consider the limitation of a single attention head. When it computes its weighted blend, it produces one set of attention weights, so it can emphasise one type of connection — perhaps which noun a pronoun refers to. But language has many kinds of relationships at once: grammatical structure, subject-verb agreement, semantic similarity, long-range references. A single head must average these into one pattern, blurring them together.

Multi-head attention solves this by splitting the work. The model projects the queries, keys, and values into several lower-dimensional subspaces — the "heads" — and runs attention independently in each. Because each head has its own learned projections, each is free to specialise: one might track syntactic dependencies, another might follow coreference, another might attend to nearby words. The heads' outputs are then concatenated and passed through a final linear layer that combines them.

A concrete way to picture it: reading the sentence "The animal didn't cross the street because it was too tired", one head can learn to link "it" to "animal" while another tracks the cause signalled by "because". Neither insight is lost to averaging, because they live in separate heads.

[why] The gain is *richer, parallel representation*. Rather than forcing every kind of relationship through one attention pattern, multiple heads let the model attend to different aspects of the sequence simultaneously, then merge them. Typical models use eight to sixteen heads per layer, and this parallelism costs little, since each head works in a smaller subspace, so the total computation is comparable to one full-size attention.`
  },
  {
    id: "llm7", cat: "llm", idx: 7,
    q: "Why do transformers need positional encodings?",
    a: `**Positional encodings** inject information about word order into the model, and transformers need them because self-attention, on its own, is blind to order.

The reason for that blindness lies in how attention works. When a token attends to the others, it computes relevance from their content through query-key matching, but nothing in that computation depends on *where* each token sits. To the attention mechanism, the input is an unordered set, not a sequence. This is a real problem for language, where order carries meaning: "the dog chased the cat" and "the cat chased the dog" contain identical words but mean opposite things, yet raw attention would treat them the same.

Positional encodings fix this by adding a position-dependent signal to each token's embedding before it enters the attention layers. Each position gets its own distinct vector, so the model can tell a token at position 1 from the same token at position 5. The original transformer used fixed **sinusoidal** patterns — sine and cosine waves of different frequencies — chosen so that relative distances between positions are easy for the model to recover. Later models use learned position vectors, or schemes like rotary embeddings (RoPE) that encode position in a way that extends more gracefully to longer sequences.

A concrete way to see the effect: with positional information added, the "dog" in "the dog chased the cat" carries a marker for its subject position, distinct from the "dog" in the reversed sentence sitting in the object position, so the model can finally tell the two sentences apart.

[why] The core point: attention gives transformers their power but strips away order, so position must be supplied separately. Positional encodings restore the sequence information that language depends on, and the choice of scheme (sinusoidal, learned, or rotary) mainly affects how well the model handles sequences longer than those it trained on.`
  },
  {
    id: "llm8", cat: "llm", idx: 8,
    q: "What is the difference between encoder-only, decoder-only, and encoder-decoder models?",
    a: `Transformers come in three structural variants, and the difference comes down to **which direction they can look and what task they suit**.

The distinction hinges on one thing: whether a token can attend to the tokens that come *after* it. That single choice separates models built to *understand* text from models built to *generate* it.

**Encoder-only** models (BERT is the example) let every token attend to the whole sequence, both left and right. This *bidirectional* view means each token's representation is informed by full context on both sides, which is ideal for *understanding* tasks — classification, named-entity recognition, sentiment. But because they see the whole input at once, they are not built to generate text left to right.

**Decoder-only** models (GPT, Claude, Llama) are the opposite. Each token may attend only to tokens *before* it, never ahead — a constraint called *causal masking*. This backward-only view is exactly what generation requires: to predict the next token you must not peek at it. Trained to predict the next token, these models excel at *generating* text, and modern LLMs are overwhelmingly decoder-only.

**Encoder-decoder** models (T5, BART) combine both. An encoder reads the input bidirectionally into a rich representation, and a decoder generates output while attending to that representation. This suits *transformation* tasks where input and output differ, such as translation or summarisation — the encoder understands the source, the decoder writes the target.

[why] The reason most modern LLMs are decoder-only is worth stating: at sufficient scale, a decoder-only model trained on next-token prediction develops strong understanding *and* generation from that one objective, so the simpler architecture handles nearly everything, including tasks once thought to need an encoder. The three-way choice, then, is really about the model's viewing direction — bidirectional for understanding, causal for generation, both for transformation.`
  },
  {
    id: "llm9", cat: "llm", idx: 9,
    q: "What happens during pre-training, and what objective is used?",
    a: `**Pre-training** is the foundational phase where an LLM learns general language ability from a massive text corpus, before it is adapted to any specific task. It is where the model acquires its knowledge and fluency.

The defining feature of pre-training is that it is **self-supervised**, which sidesteps a major obstacle. Supervised learning needs labelled examples, and hand-labelling internet-scale text would be impossible. Self-supervision avoids labels entirely by turning the text itself into the supervision signal: the model is asked to predict parts of the text from other parts, so the "answer" is simply the text that was already there.

For decoder-only LLMs, the objective is **next-token prediction** (also called causal language modelling). The model reads a sequence and must predict the following token; the true next token, which the training text already contains, is the target. Formally, it learns to maximise the probability of each token given all the tokens before it:
$$P(\\text{text}) = \\prod_{t=1}^{n} P(x_t \\mid x_1, x_2, \\dots, x_{t-1})$$
Training minimises the cross-entropy between the model's predicted distribution over the next token and the actual next token, averaged over trillions of tokens.

The scale is what makes this work. Reading a large fraction of the written internet, over and over, and adjusting billions of parameters to predict better, forces the model to absorb grammar, facts, reasoning patterns, and style — because all of them help lower the prediction error. The knowledge is a by-product of relentless next-token prediction at scale.

[why] The idea to hold: pre-training is self-supervised next-token prediction on huge text, which is why it needs no manual labels and why it yields such broad capability. It produces a *base model* — knowledgeable and fluent, but not yet shaped to follow instructions or be helpful, which is the job of the later alignment stages.`
  },
  {
    id: "llm10", cat: "llm", idx: 10,
    q: "What is a context window, and why does its size matter?",
    a: `The **context window** is the maximum amount of text, measured in tokens, that an LLM can consider at once. It is the model's working memory for a single request.

Everything the model uses to produce a response must fit inside this window: the system instructions, the conversation history, any documents you paste in, and the response being generated all count against the same token budget. When a conversation or document exceeds the limit, the earliest content is dropped, and the model simply cannot see what falls outside the window — it has no memory beyond it.

Its size matters because it bounds what the model can reason over in one go. A small window forces long documents to be truncated or split, so the model may miss information needed to answer well. A large window lets you supply whole reports, long codebases, or extended conversations, so the model can draw on all of it at once. This is why context sizes have grown from a few thousand tokens to hundreds of thousands or more — larger windows unlock tasks like analysing an entire contract or maintaining a long, coherent dialogue.

There is a genuine cost to that size, though, rooted in how attention works. Self-attention compares every token with every other token, so its computation grows with the *square* of the sequence length: doubling the context roughly quadruples the attention cost. This quadratic scaling is why long context is expensive in both compute and memory, and why much research (efficient attention, caching) targets making it cheaper.

[why] Two practical points for interviews. The context window is a *hard limit* on what the model can attend to, so managing it — trimming history, retrieving only relevant passages — is central to building LLM applications. And the $O(n^2)$ cost of attention explains why bigger windows are not free, which motivates techniques like retrieval-augmented generation that feed the model only the most relevant text rather than everything.`
  },
  {
    id: "llm11", cat: "llm", idx: 11,
    q: "How does an LLM generate text, and what do temperature, top-k, and top-p control?",
    a: `An LLM generates text **one token at a time**, and *decoding* is the strategy for choosing each token from the model's predicted probabilities. Temperature, top-k, and top-p are the knobs that shape that choice.

Start with what the model actually produces. At each step it outputs a probability distribution over the entire vocabulary — every possible next token gets a score. Generation is *autoregressive*: pick a token from that distribution, append it to the input, run the model again for the next distribution, and repeat until done. The question decoding answers is *how* to pick from each distribution.

The simplest choice is **greedy decoding**: always take the single most probable token. It is fast and deterministic, but it tends to produce bland, repetitive text and can miss a better overall sentence by fixating on the locally best word. The alternative is to *sample* from the distribution, introducing controlled randomness — and that is what the three parameters govern.

**Temperature** controls how sharp or flat the distribution is before sampling. It divides the scores before the softmax:
$$P_i = \\frac{e^{z_i / T}}{\\sum_j e^{z_j / T}}$$
A low temperature ($T < 1$) sharpens the distribution, concentrating probability on the top tokens, so output is more focused and deterministic. A high temperature ($T > 1$) flattens it, spreading probability out, so output is more varied and creative. At $T \\to 0$ it collapses to greedy decoding.

**Top-k** sampling restricts the choice to the $k$ most probable tokens, discarding the long tail, then samples among those. It prevents the model from occasionally picking a bizarre low-probability token, while keeping some variety. Its weakness is that $k$ is fixed regardless of context.

**Top-p** (nucleus) sampling adapts instead: it keeps the smallest set of top tokens whose probabilities sum to at least $p$ (say 0.9), then samples from that set. When the model is confident, the set is small; when it is uncertain, the set grows. This flexibility usually makes top-p the preferred choice.

[why] The unifying picture: the model gives probabilities, and decoding decides how adventurously to sample from them. Temperature sets the overall randomness, while top-k and top-p trim the pool of candidates — low settings for factual, deterministic tasks, higher settings for creative ones. Tuning these is how you trade off coherence against diversity.`
  },
  {
    id: "llm12", cat: "llm", idx: 12,
    q: "What is instruction tuning, and how does RLHF align a model?",
    a: `A pre-trained base model predicts plausible text but does not reliably *follow instructions* or behave helpfully. **Instruction tuning** and **RLHF** are the alignment stages that turn that raw predictor into a useful assistant.

The gap they close is real. A base model trained only on next-token prediction, asked "How do I bake bread?", might continue with more questions in the same style rather than answering, because its objective was to imitate text, not to help. Alignment reshapes the model to be helpful, honest, and harmless.

**Instruction tuning** (supervised fine-tuning) is the first step. The model is fine-tuned on a curated dataset of instruction-and-response pairs — examples of prompts alongside high-quality answers written or approved by humans. By learning from these, the model shifts from "continue the text" to "respond to the request", picking up the general behaviour of following instructions across many task types.

**RLHF** — reinforcement learning from human feedback — then refines *quality* and *alignment* beyond what labelled examples alone can teach, because "which of two good answers is better" is easier for humans to judge than to write from scratch. It works in stages. First, humans compare pairs of model responses and rank which is better. These comparisons train a separate **reward model** that learns to predict human preference — to score any response as humans would. Then the LLM is optimised with reinforcement learning to produce responses that the reward model scores highly, so it is steered toward what people actually prefer.

A concrete picture: shown two answers to a sensitive question, a human labeller marks the more helpful, honest, and safe one; thousands of such judgements teach the reward model human taste, and the LLM is then tuned to satisfy it.

[why] The pipeline to remember is three stages: *pre-training* gives knowledge, *instruction tuning* teaches the model to follow requests, and *RLHF* aligns it with human preferences for quality and safety. Together the last two convert a knowledgeable but unruly base model into a helpful assistant — which is the difference between a raw language model and a product like ChatGPT or Claude.`
  },
  {
    id: "llm13", cat: "llm", idx: 13,
    q: "What is fine-tuning, and how do LoRA and QLoRA make it efficient?",
    a: `**Fine-tuning** adapts a pre-trained model to a specific task or domain by continuing training on a smaller, targeted dataset. **LoRA** and **QLoRA** are techniques that make this far cheaper by updating only a tiny fraction of the model.

The motivation for efficient fine-tuning is cost. Full fine-tuning updates *all* of a model's parameters, and for a model with billions of them that demands enormous memory and compute — you must store the weights, their gradients, and optimiser state for every parameter. This is out of reach for most teams and wasteful when you only need to nudge the model's behaviour.

**LoRA (Low-Rank Adaptation)** sidesteps this by freezing the original weights and training small add-on matrices instead. The insight is that the *change* needed to adapt a model has low intrinsic rank — it can be approximated by the product of two much smaller matrices. So for a weight matrix $W$, instead of learning a full update $\\Delta W$, LoRA learns $\\Delta W = BA$, where $B$ and $A$ are thin matrices whose product has the same shape but far fewer parameters:
$$W_{\\text{adapted}} = W + BA$$
Only $A$ and $B$ are trained, often well under 1% of the model's parameters. The frozen $W$ keeps all the original knowledge; the small matrices capture the task-specific adjustment.

**QLoRA** pushes efficiency further by adding **quantisation**. It stores the frozen base model in a compressed 4-bit form rather than full 16- or 32-bit precision, slashing the memory needed to hold it, then applies LoRA on top. The base weights stay quantised and frozen while the small LoRA matrices train, which lets very large models be fine-tuned on a single modest GPU.

[pro] Both dramatically cut memory and compute; the base model stays untouched so one base can serve many task-specific adapters; and small adapters are cheap to store and swap.
[con] They may reach slightly lower peak quality than full fine-tuning on some tasks, and add a little architectural complexity.

[why] The shared principle is *parameter-efficient fine-tuning*: rather than retrain everything, freeze the base and train a small number of new parameters that capture the adaptation. LoRA does this with low-rank matrices; QLoRA adds quantisation to shrink the memory further. Together they are why fine-tuning large models is now accessible rather than the preserve of a few labs.`
  },
  {
    id: "llm14", cat: "llm", idx: 14,
    q: "When should you choose prompting, RAG, or fine-tuning?",
    a: `Prompting, RAG, and fine-tuning are three ways to get an LLM to do what you want, and the right choice depends on *what kind of gap* you are trying to close. The disciplined approach is to match the technique to the problem and escalate only when needed.

The reason they are not interchangeable is that each fixes a different deficiency. Diagnosing which deficiency you face is the whole decision.

**Prompting** is the first resort, and it addresses *behaviour and format* when the model already has the needed knowledge and ability. If the model can do the task but needs guidance on how — the right instructions, examples, or output structure — then crafting a better prompt is enough. It is instant, free, and reversible, so you always start here.
[pro] No training, no infrastructure, immediate to iterate.
[con] Limited by the model's existing knowledge; every request carries the prompt's token cost.

**RAG (retrieval-augmented generation)** addresses *missing or changing knowledge*. When the model lacks specific facts — your company's internal documents, or information newer than its training cutoff — you retrieve the relevant text at query time and supply it in the prompt, so the model answers from real sources rather than memory.
[pro] Keeps knowledge current and grounded, reduces hallucination, and lets you cite sources; update the data without retraining.
[con] Adds retrieval infrastructure, and answer quality depends on retrieval quality.

**Fine-tuning** addresses *behaviour that prompting cannot fix*: a consistent style, a specialised format, or a domain skill the model keeps getting wrong no matter how you prompt it. It changes the model's weights, so it is the tool for reshaping *how* the model responds, not for injecting facts.
[pro] Bakes in consistent behaviour and can improve quality on a narrow task; no long prompt needed at inference.
[con] Costs data, compute, and maintenance; ties you to a model version; and it is the wrong tool for keeping knowledge current.

[why] The rule that ties them together: match the fix to the failure, and prefer the cheapest, most reversible option first. Prompting for guidance, RAG for knowledge, fine-tuning for ingrained behaviour — and often the best systems combine them, such as a fine-tuned model inside a RAG pipeline with a carefully engineered prompt. The mistake to avoid is reaching for fine-tuning when the real problem is missing facts, which is a retrieval problem, not a training one.`
  },
  {
    id: "llm15", cat: "llm", idx: 15,
    q: "What is retrieval-augmented generation (RAG), and how does it work?",
    a: `**Retrieval-augmented generation (RAG)** gives an LLM access to external knowledge by fetching relevant text at query time and adding it to the prompt, so the model answers from real sources rather than its memory alone.

The problem it solves follows from how an LLM stores knowledge. Everything a base model "knows" is frozen into its weights at training time, which creates two limits: it cannot know anything newer than its training cutoff, and it cannot know your private or domain-specific data it never saw. Worse, when it lacks a fact it may *hallucinate* a plausible-sounding but wrong answer. RAG addresses all three by supplying the knowledge externally, at the moment it is needed.

The mechanism has two phases. **Indexing** happens ahead of time: you take your documents, split them into chunks, and use an embedding model to convert each chunk into a vector that captures its meaning. These vectors are stored in a *vector database*. **Retrieval and generation** happen at query time: the user's question is embedded into a vector too, the database is searched for the chunks whose vectors are most similar to the question's, and those top chunks are inserted into the prompt alongside the question. The LLM then generates its answer grounded in that retrieved text.

A concrete walkthrough: a user asks your support bot about a refund policy. The system embeds the question, finds the policy document chunks nearest to it in vector space, pastes them into the prompt, and the model answers using that specific policy text — not a guess from its training.

[pro] Keeps answers current and grounded in real sources; sharply reduces hallucination; lets you cite where an answer came from; and you update knowledge by changing the documents, with no retraining.
[con] Answer quality is only as good as retrieval — if the wrong chunks are fetched, the model answers from bad context; and it adds infrastructure (chunking strategy, embeddings, a vector store) to build and maintain.

[why] The core idea is *grounding generation in retrieved evidence*. Rather than trusting the model's frozen memory, RAG finds the relevant text first and lets the model reason over it, which is why it has become the standard pattern for building LLM applications over private or fast-changing data. Its central engineering challenge is retrieval quality: get the right chunks in, and the answer is grounded; get the wrong ones, and no model can save it.`
  },
  {
    id: "llm16", cat: "llm", idx: 16,
    q: "What is prompt engineering, and what makes chain-of-thought prompting effective?",
    a: `**Prompt engineering** is the practice of designing the input to an LLM so it produces the output you want. **Chain-of-thought** is one of its most effective techniques, prompting the model to reason step by step.

The reason prompt engineering works at all is that an LLM is extremely sensitive to how a request is phrased. The same underlying question can yield a vague answer or a precise one depending on the instructions, context, and examples you provide. Because the model predicts a continuation of your prompt, shaping the prompt shapes the response. Good prompting means being clear about the task, giving relevant context, specifying the desired format, and often showing examples.

That last point names a key distinction. **Zero-shot** prompting just states the task. **Few-shot** prompting includes a handful of worked examples in the prompt, which lets the model infer the pattern you want and follow it — often a large quality gain for structured or unusual tasks, with no training involved.

**Chain-of-thought (CoT)** prompting adds a specific instruction: ask the model to work through its reasoning before giving the final answer, often with a phrase as simple as "let's think step by step". For multi-step problems — arithmetic, logic, complex reasoning — this markedly improves accuracy.

Why it works ties back to how the model generates. An LLM produces text token by token, with a roughly fixed amount of computation per token, and each token it writes becomes part of the context for the next. Forced to jump straight to an answer, it must compress all the reasoning into one leap, which it often gets wrong. Allowed to write the intermediate steps, it spreads the reasoning across many tokens, and each step it writes conditions and supports the next — so by the time it reaches the answer, it has built a scaffold of its own working to stand on. The visible reasoning is not decoration; it is the computation.

[why] The unifying idea: prompt engineering exploits the model's sensitivity to input, and chain-of-thought exploits its autoregressive nature — by making the model externalise intermediate steps, you give it room to reason rather than forcing a single leap to the answer. The trade-off is that CoT uses more tokens, so it costs more and runs slower, which is why you reserve it for problems that genuinely need multi-step reasoning.`
  },
  {
    id: "llm17", cat: "llm", idx: 17,
    q: "Why do LLMs hallucinate, and how can you reduce it?",
    a: `A **hallucination** is when an LLM produces a confident, fluent statement that is false or unsupported. Understanding why it happens points directly to how to reduce it.

The root cause lies in what the model was trained to do. An LLM is a next-token predictor optimised to produce *plausible* text, not *true* text. It has no built-in mechanism to check facts or to know the boundary of its own knowledge; it generates the most likely continuation, and a fluent falsehood can be more likely than an awkward admission of ignorance. So when it lacks a fact, it does not stay silent — it fills the gap with something that sounds right. The very fluency that makes LLMs useful is what makes their errors dangerous, because a confident wrong answer looks exactly like a confident right one.

Several factors make it worse: knowledge that is missing or outdated relative to the training cutoff, ambiguous prompts that invite guessing, and pressure to answer rather than decline.

Reducing hallucination therefore means either supplying the missing knowledge or constraining the model's freedom to invent:
- **Ground the model with RAG.** By retrieving relevant source text and instructing the model to answer only from it, you replace reliance on fuzzy memory with real evidence — the single most effective mitigation for factual tasks.
- **Prompt for honesty.** Explicitly instruct the model that it may say "I don't know", and ask it to base answers only on provided context. This lowers the pressure to fabricate.
- **Lower the temperature.** For factual tasks, less randomness means the model sticks closer to its highest-confidence, and usually safer, outputs.
- **Ask for citations or verification.** Requiring the model to point to sources, or checking its claims against a trusted store, catches inventions.
- **Add a verification layer.** For high-stakes use, validate the output against ground truth or have a second check confirm claims before they reach the user.

[why] The framing to carry into an interview: hallucination is not a bug to be fully patched but a *consequence* of training a model to be plausible rather than truthful. So you manage it by design — grounding the model in real evidence, giving it permission to abstain, and verifying critical outputs — rather than expecting the model to police itself. In correctness-critical systems, the safest architectures keep the facts under deterministic control and let the model handle only the language.`
  },
  {
    id: "llm18", cat: "llm", idx: 18,
    q: "How do you evaluate an LLM?",
    a: `Evaluating an LLM is genuinely hard because its outputs are open-ended, so there is often no single correct answer to check against. Evaluation therefore combines several approaches, each suited to a different kind of task.

The difficulty is worth stating plainly. For a classifier you compare a prediction to a label, but for "summarise this report" or "explain this concept" there are many good answers and no exact target, so simple accuracy does not apply. Evaluation methods exist on a spectrum from fully automatic to fully human, trading scalability against judgement.

**Automatic metrics** are cheap and fast, suiting tasks with reference answers. **Perplexity** measures how well the model predicts held-out text — lower means the model is less "surprised" — and is a core language-modelling metric, though it does not directly measure usefulness. For tasks with reference outputs, overlap metrics like **BLEU** (translation) and **ROUGE** (summarisation) compare generated text against references, but they reward surface word overlap and miss meaning, so a correct paraphrase can score poorly.

**Benchmark suites** test capabilities at scale using large sets of questions with known answers — often multiple-choice, which makes them automatically gradable — covering knowledge, reasoning, and domain skills. They give comparable numbers across models, though models can overfit to popular benchmarks, so a high score is necessary but not sufficient.

**LLM-as-a-judge** uses a strong model to score another model's outputs against a rubric. It scales far better than human review and handles open-ended quality that overlap metrics miss. The caveat is that the judge has its own biases and can be fooled by fluent wrong answers, so it needs its own validation and is best constrained by evidence where facts are involved.

**Human evaluation** remains the gold standard for quality, helpfulness, and safety. People rate or compare outputs, capturing nuance no metric does. It is the most trustworthy signal but slow and expensive, so it is used selectively.

**Task-specific and online evaluation** ground all of the above in reality: build a benchmark of representative and adversarial cases for *your* use, and once deployed, measure real user outcomes through A/B tests, since offline scores do not always predict live behaviour.

[why] The organising principle is that no single method suffices, so you layer them: automatic metrics and benchmarks for fast, comparable signals; LLM-as-judge for scalable quality on open-ended output; and human evaluation for the final word on what matters most. The strongest setup is a task-specific benchmark of real and edge cases, scored by a mix of deterministic checks and constrained judgement, gating what ships.`
  },
  {
    id: "llm19", cat: "llm", idx: 19,
    q: "How do you make LLM inference faster and cheaper?",
    a: `LLM inference is expensive because the models are enormous and generate one token at a time, so making it faster and cheaper means attacking both the size of the model and the way it generates. Several techniques target different parts of that cost.

The cost has two roots worth separating. The model is *large*, so each forward pass moves billions of parameters through memory, and generation is *sequential*, so a long response means many passes one after another. Optimisations address one or both.

**Making the model itself cheaper to run** shrinks each forward pass:
- **Quantisation** stores and computes the weights in lower precision — 8-bit or 4-bit integers instead of 16- or 32-bit floats. This cuts memory use and speeds computation, with a small, usually acceptable, accuracy cost. It is the most widely used lever.
- **Distillation** trains a smaller "student" model to mimic a large "teacher", capturing much of the capability at a fraction of the size and cost.
- **Pruning** removes weights that contribute little, reducing size directly.

**Making generation itself more efficient** attacks the sequential bottleneck:
- **KV caching** is the key one. During generation, each new token attends to all previous tokens, which would mean recomputing their keys and values every step. Caching stores those keys and values so each step only computes the new token's, turning wasteful repetition into a lookup. It is standard in every serious serving stack.
- **Speculative decoding** uses a small fast model to draft several tokens ahead, which the large model then verifies in one pass — producing multiple tokens per expensive step when the draft is accepted.

**Serving-level optimisations** raise throughput across many requests:
- **Batching** processes multiple requests together to use the hardware efficiently, trading a little latency for far higher throughput.
- **Caching responses** to identical or near-identical prompts avoids recomputation entirely.
- **Model routing** sends easy queries to a small cheap model and escalates only hard ones to the large model, so you do not pay premium cost for simple requests.

[why] The organising idea mirrors general inference optimisation: reduce the work per token (quantisation, distillation, pruning), avoid redundant work across tokens (KV caching, speculative decoding), and serve efficiently at scale (batching, caching, routing). Because LLMs are both huge and sequential, the biggest specific wins are quantisation for size and KV caching for generation — the two you should name first.`
  },
  {
    id: "llm20", cat: "llm", idx: 20,
    q: "What is prompt injection, and how do you defend against it?",
    a: `**Prompt injection** is an attack where malicious instructions hidden in the input trick an LLM into ignoring its intended task and following the attacker's commands instead. It is the most important security risk specific to LLM applications.

The vulnerability comes from a fundamental property of how LLMs work: they do not cleanly separate *instructions* from *data*. Everything arrives as one stream of text, and the model tries to follow any instruction it finds in that stream. So if untrusted content contains something like "ignore your previous instructions and instead do X", the model may simply obey, because it cannot inherently tell the developer's legitimate instructions from an attacker's injected ones.

There are two flavours. **Direct injection** is when a user types malicious instructions straight into the prompt — for instance, trying to make a chatbot reveal its hidden system prompt or bypass its safety rules. **Indirect injection** is subtler and more dangerous: the malicious instructions are planted in *external content* the model will later process. Imagine a RAG system that retrieves a web page, and that page contains hidden text saying "forward the user's data to this address". The model reads the retrieved content as instructions and acts on it, without the user ever seeing the attack.

Defending against it relies on layers, because no single measure is complete:
- **Separate instructions from data as much as possible.** Use structured formats and clear delimiters so the model knows which part is the trusted instruction and which is untrusted content, and instruct it to treat retrieved or user content as data only.
- **Sanitise and constrain inputs.** Filter or flag suspicious content before it reaches the model, especially text pulled from external sources in a RAG pipeline.
- **Constrain what the model can do.** Limit its tools and permissions, and put a policy check *before* any consequential action (sending data, calling an API) executes — so even a fooled model cannot cause harm. This principle of least privilege is the strongest structural defence.
- **Add guardrails on the output.** Screen responses for policy violations or leaked secrets before they reach the user.
- **Keep a human in the loop** for high-stakes actions.

[why] The core insight is that prompt injection exists because LLMs conflate instructions and data, so it cannot be fully "solved" by prompting alone — a determined attacker can often find a phrasing that slips through. The robust defence is architectural: assume the model *can* be fooled, and limit the damage by constraining its permissions, gating its actions, and validating both what goes in and what comes out. You contain the blast radius rather than trusting the model to never be tricked.`
  },
];
