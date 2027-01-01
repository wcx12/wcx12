# 学术履历

## 教育背景

- **{{EDUCATION_INSTITUTION}}**\
  {{EDUCATION_MAJOR}}，本科，{{EDUCATION_PERIOD}}

我把北理四年里印象最深的地方放进了一张三维地图，叫做[大学岛](https://wcx12.github.io/university-island/zh/)。

## 论文

{{PUBLICATIONS}}

我以第一作者身份参与了两项研究的构思、方法设计、数据整理与定量分析。两篇论文的软件开发由合作者负责，配套代码见 ddfs430 的 [TF-VPR](https://github.com/ddfs430/TF-VPR) 和 [Synergistic Learning](https://github.com/ddfs430/Synergistic-Learning) 仓库。

## 研究兴趣

- **生成式推荐**
  - **[语义 ID 与推荐排序](../research/generative-recommendation/)**\
    我在五个 Amazon 商品类目上开展 TIGER 实验，考察各层编码的容量分配和预测顺序如何影响推荐排序。
- **计算机视觉**
  - **[视觉地点识别](../research/vpr/)**\
    在不做任务微调的条件下，比较不同模型在视角和光照变化时辨认同一地点的能力。
  - **[医学影像分析](../research/medical-image-analysis/)**\
    在主动学习选出待标注样本后，研究如何用有限的标注训练分类器。

## 代表项目

- **[岗位检索与匹配](../projects/) · 团队项目，2026 年下半年**\
  我参与开发岗位向量召回模块，将推荐理由关联到原始岗位信息，并核验不同来源的重复公告。评测字段提取时，我按原始公告划分数据，避免同一公告的转载版本同时出现在训练集和测试集。
- **[FusionTrack](https://github.com/wcx12/FusionTrack) · 本科毕业设计**\
  在一次[点云配准](../research/point-cloud-registration/)实验中，我发现增加迭代次数能减小旋转误差，却让两个点集之间的距离变大了。[实验记录](https://github.com/wcx12/FusionTrack/blob/main/code/registration/EXPERIMENT_RECORD.md#L817-L836)
- **[major-intel](../projects/major-intel/) · 公开检索原型**\
  两个离线示例展示了高校招生信息检索工具如何在查询数据库前检查条件是否齐全。[源代码](https://github.com/wcx12/major-intel)
- **[数学教学与可视化](../teaching/)**\
  数学讲义与互动图解，涵盖四面体不等式等专题。

## 技术能力

- **研究工具**\
  Python、PyTorch、TensorFlow、OpenCV 与 scikit-learn
- **检索与数据系统**\
  MySQL、SQL 检索、工具调用与数据质量核验
- **可复现实验**\
  Linux、Git、基准测试设计与自动化测试
- **科研发布**\
  LaTeX、GitHub Actions、技术文档与交互式可视化
