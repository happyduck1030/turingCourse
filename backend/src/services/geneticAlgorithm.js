import mongoose from 'mongoose';
import CourseInfo from '../models/CourseInfo.js';
import Classroom from '../models/Classroom.js';
import Class from '../models/Class.js';
import CourseTable from '../models/CourseTable.js';
import UnscheduledTime from '../models/UnscheduledTime.js';
import PreCourse from '../models/PreCourse.js';

/**
 * 遗传算法生成课表
 * 
 * 算法特点：
 * 1. 多目标适应度函数：Fitness = α*(1 - 冲突率) + β*资源利用率 + γ*时间均匀度
 * 2. 量子退火优化：在变异阶段引入模拟退火思想
 * 3. 自适应参数调整
 */

// 算法参数配置（优化为更快的参数）
const GA_CONFIG = {
  POPULATION_SIZE: 50,         // 种群大小（降低以加快速度）
  MAX_GENERATIONS: 50,         // 最大迭代次数（降低以加快速度）
  CROSSOVER_RATE: 0.8,         // 交叉概率
  MUTATION_RATE: 0.15,         // 变异概率
  ELITE_RATE: 0.1,             // 精英保留比例
  ALPHA: 0.6,                  // 冲突率权重
  BETA: 0.3,                   // 资源利用率权重
  GAMMA: 0.1,                  // 时间均匀度权重
  COOLING_RATE: 0.95,          // 退火冷却率（用于变异阶段的模拟退火）
  INITIAL_TEMPERATURE: 1000    // 初始温度（用于模拟退火）
};

// 时间槽定义（周一到周五，每天8节课）
const WEEK_DAYS = [1, 2, 3, 4, 5];  // 周一到周五
const PERIODS = [1, 2, 3, 4, 5, 6, 7, 8];  // 8节课

/**
 * 课程安排（个体基因）
 */
class ScheduleGene {
  constructor(course, classCode, week, dayOfWeek, period, classroomCode) {
    this.course = course;
    this.classCode = classCode;
    this.week = week;
    this.dayOfWeek = dayOfWeek;
    this.period = period;
    this.classroomCode = classroomCode;
  }

  clone() {
    return new ScheduleGene(
      this.course,
      this.classCode,
      this.week,
      this.dayOfWeek,
      this.period,
      this.classroomCode
    );
  }
}

/**
 * 个体（一个完整的课表方案）
 */
class Individual {
  constructor(genes = []) {
    this.genes = genes;
    this.fitness = 0;
    this.conflictRate = 1;
    this.resourceUtilization = 0;
    this.timeUniformity = 0;
  }

  clone() {
    const cloned = new Individual();
    cloned.genes = this.genes.map(gene => gene.clone());
    cloned.fitness = this.fitness;
    cloned.conflictRate = this.conflictRate;
    cloned.resourceUtilization = this.resourceUtilization;
    cloned.timeUniformity = this.timeUniformity;
    return cloned;
  }
}

/**
 * 遗传算法主类
 */
export class GeneticAlgorithm {
  constructor(taskId, startDate) {
    this.taskId = taskId;
    this.startDate = startDate;
    this.courses = [];
    this.classrooms = [];
    this.classes = new Map();
    this.unscheduledTimes = [];
    this.preCourses = [];
    this.population = [];
    this.generation = 0;
    this.bestIndividual = null;
    this.temperature = GA_CONFIG.INITIAL_TEMPERATURE;
  }

  /**
   * 初始化数据
   */
  async initialize() {
    console.log('初始化遗传算法数据...');
    
    // 加载课程信息
    this.courses = await CourseInfo.find({ taskId: this.taskId });
    if (this.courses.length === 0) {
      throw new Error('没有找到课程信息');
    }

    // 加载教室信息
    this.classrooms = await Classroom.find({ taskId: this.taskId, status: 1 });
    if (this.classrooms.length === 0) {
      throw new Error('没有找到可用教室');
    }

    // 加载班级信息
    const classes = await Class.find({ taskId: this.taskId });
    classes.forEach(cls => {
      this.classes.set(cls.classCode, cls);
    });

    // 加载不排课时间
    this.unscheduledTimes = await UnscheduledTime.find({ taskId: this.taskId });

    // 加载预排课信息
    this.preCourses = await PreCourse.find({ taskId: this.taskId });

    console.log(`数据加载完成: ${this.courses.length}门课程, ${this.classrooms.length}间教室, ${classes.length}个班级`);
    
    // 验证数据完整性
    const coursesWithClasses = this.courses.filter(c => c.classComposition && c.classComposition.length > 0);
    console.log(`有效课程（有班级组成）: ${coursesWithClasses.length}门`);
    
    if (coursesWithClasses.length === 0) {
      throw new Error('没有找到有效的课程（课程必须至少有一个班级组成）');
    }
  }

  /**
   * 初始化种群
   */
  initializePopulation() {
    console.log('初始化种群...');
    this.population = [];

    let totalGenes = 0;
    for (let i = 0; i < GA_CONFIG.POPULATION_SIZE; i++) {
      const individual = new Individual();
      
      // 为每门课程生成安排
      for (const course of this.courses) {
        const weekRange = this.parseWeekRange(course.studyWeek);
        
        // 检查课程是否有班级组成
        if (!course.classComposition || course.classComposition.length === 0) {
          console.warn(`课程 ${course.courseCode} 没有班级组成，跳过`);
          continue;
        }
        
        for (const classCode of course.classComposition) {
          const classInfo = this.classes.get(classCode);
          if (!classInfo) {
            console.warn(`班级 ${classCode} 不存在，跳过`);
            continue;
          }

          // 为该课程的每个课时安排时间和教室
          for (let week = weekRange.start; week <= weekRange.end; week++) {
            // 确保 studyWeekHour 有效
            const weekHour = course.studyWeekHour || 2;
            for (let h = 0; h < weekHour; h++) {
              // 随机选择时间和教室
              const dayOfWeek = WEEK_DAYS[Math.floor(Math.random() * WEEK_DAYS.length)];
              const period = PERIODS[Math.floor(Math.random() * PERIODS.length)];
              
              // 优先使用固定教室
              let classroom = this.classrooms.find(c => c.classroomCode === course.classroomCode);
              if (!classroom) {
                // 随机选择可用教室
                const available = this.classrooms.filter(c => 
                  this.isClassroomCompatible(c, course)
                );
                if (available.length > 0) {
                  classroom = available[Math.floor(Math.random() * available.length)];
                } else if (this.classrooms.length > 0) {
                  classroom = this.classrooms[Math.floor(Math.random() * this.classrooms.length)];
                }
              }

              if (classroom) {
                individual.genes.push(new ScheduleGene(
                  course,
                  classCode,
                  week,
                  dayOfWeek,
                  period,
                  classroom.classroomCode
                ));
                totalGenes++;
              } else {
                console.warn(`无法为课程 ${course.courseCode} 找到可用教室`);
              }
            }
          }
        }
      }

      // 只有个体有基因时才加入种群
      if (individual.genes.length > 0) {
        this.population.push(individual);
      } else {
        console.warn(`第 ${i + 1} 个个体没有基因，跳过`);
      }
    }

    console.log(`种群初始化完成，大小: ${this.population.length}, 总基因数: ${totalGenes}`);
    
    if (this.population.length === 0) {
      throw new Error('种群初始化失败：没有生成任何有效个体，请检查课程、班级和教室数据');
    }
  }

  /**
   * 解析周次范围
   */
  parseWeekRange(studyWeek) {
    let start = 1, end = 16;
    if (studyWeek) {
      const parts = studyWeek.split('-');
      if (parts.length === 2) {
        start = parseInt(parts[0]) || 1;
        end = parseInt(parts[1]) || 16;
      }
    }
    return { start, end };
  }

  /**
   * 检查教室是否兼容课程
   */
  isClassroomCompatible(classroom, course) {
    // 检查教室类型是否匹配
    if (course.classroomType && classroom.classroomType !== course.classroomType) {
      return false;
    }
    // 检查校区是否匹配
    if (course.courseCampus && classroom.campus !== course.courseCampus) {
      return false;
    }
    return true;
  }

  /**
   * 计算适应度
   */
  calculateFitness(individual) {
    const conflictRate = this.calculateConflictRate(individual);
    const resourceUtilization = this.calculateResourceUtilization(individual);
    const timeUniformity = this.calculateTimeUniformity(individual);

    // 多目标适应度函数
    const fitness = GA_CONFIG.ALPHA * (1 - conflictRate) + 
                    GA_CONFIG.BETA * resourceUtilization + 
                    GA_CONFIG.GAMMA * timeUniformity;

    individual.fitness = fitness;
    individual.conflictRate = conflictRate;
    individual.resourceUtilization = resourceUtilization;
    individual.timeUniformity = timeUniformity;

    return fitness;
  }

  /**
   * 计算冲突率
   */
  calculateConflictRate(individual) {
    const conflicts = new Set();
    
    // 检查教室时间冲突
    const classroomSchedule = new Map();
    individual.genes.forEach(gene => {
      const key = `${gene.week}-${gene.dayOfWeek}-${gene.period}-${gene.classroomCode}`;
      if (classroomSchedule.has(key)) {
        conflicts.add(key);
      } else {
        classroomSchedule.set(key, gene);
      }
    });

    // 检查教师时间冲突
    const teacherSchedule = new Map();
    individual.genes.forEach(gene => {
      const key = `${gene.week}-${gene.dayOfWeek}-${gene.period}-${gene.course.teacherCode}`;
      if (teacherSchedule.has(key)) {
        conflicts.add(key);
      } else {
        teacherSchedule.set(key, gene);
      }
    });

    // 检查班级时间冲突
    const classSchedule = new Map();
    individual.genes.forEach(gene => {
      const key = `${gene.week}-${gene.dayOfWeek}-${gene.period}-${gene.classCode}`;
      if (classSchedule.has(key)) {
        conflicts.add(key);
      } else {
        classSchedule.set(key, gene);
      }
    });

    // 检查不排课时间约束
    individual.genes.forEach(gene => {
      if (this.isUnscheduledTime(gene)) {
        conflicts.add(`unscheduled-${gene.course.courseCode}-${gene.week}-${gene.dayOfWeek}-${gene.period}`);
      }
    });

    const totalSlots = individual.genes.length;
    return totalSlots > 0 ? conflicts.size / totalSlots : 1;
  }

  /**
   * 检查是否为不排课时间
   */
  isUnscheduledTime(gene) {
    return this.unscheduledTimes.some(ut => {
      if (ut.type === 'course' && ut.courseCode === gene.course.courseCode) {
        return ut.week === gene.week && 
               ut.dayOfWeek === gene.dayOfWeek && 
               ut.period === gene.period;
      }
      if (ut.type === 'teacher' && ut.teacherCode === gene.course.teacherCode) {
        return ut.week === gene.week && 
               ut.dayOfWeek === gene.dayOfWeek && 
               ut.period === gene.period;
      }
      if (ut.type === 'class' && ut.classCode === gene.classCode) {
        return ut.week === gene.week && 
               ut.dayOfWeek === gene.dayOfWeek && 
               ut.period === gene.period;
      }
      if (ut.type === 'classroom' && ut.classroomCode === gene.classroomCode) {
        return ut.week === gene.week && 
               ut.dayOfWeek === gene.dayOfWeek && 
               ut.period === gene.period;
      }
      return false;
    });
  }

  /**
   * 计算资源利用率（教室利用率）
   */
  calculateResourceUtilization(individual) {
    if (individual.genes.length === 0) return 0;

    const classroomUsage = new Map();
    const maxSlots = WEEK_DAYS.length * PERIODS.length * 20; // 假设20周

    individual.genes.forEach(gene => {
      const count = classroomUsage.get(gene.classroomCode) || 0;
      classroomUsage.set(gene.classroomCode, count + 1);
    });

    let totalUtilization = 0;
    this.classrooms.forEach(classroom => {
      const used = classroomUsage.get(classroom.classroomCode) || 0;
      const utilization = Math.min(used / maxSlots, 1);
      totalUtilization += utilization;
    });

    return totalUtilization / this.classrooms.length;
  }

  /**
   * 计算时间均匀度（课程在时间上的分布均匀程度）
   */
  calculateTimeUniformity(individual) {
    if (individual.genes.length === 0) return 0;

    // 统计每个时间段的课程数量
    const timeDistribution = new Map();
    individual.genes.forEach(gene => {
      const key = `${gene.dayOfWeek}-${gene.period}`;
      timeDistribution.set(key, (timeDistribution.get(key) || 0) + 1);
    });

    // 计算方差
    const values = Array.from(timeDistribution.values());
    if (values.length === 0) return 0;

    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);

    // 归一化到0-1（标准差越小，均匀度越高）
    const maxStdDev = mean; // 假设最大标准差为均值
    return Math.max(0, 1 - (stdDev / maxStdDev));
  }

  /**
   * 选择操作（轮盘赌选择 + 精英保留）
   */
  selection() {
    const selected = [];
    const eliteCount = Math.floor(GA_CONFIG.POPULATION_SIZE * GA_CONFIG.ELITE_RATE);
    
    // 精英保留（保留最优的个体）
    const sorted = [...this.population].sort((a, b) => b.fitness - a.fitness);
    for (let i = 0; i < eliteCount && i < sorted.length; i++) {
      selected.push(sorted[i].clone());
    }

    // 计算适应度总和（用于轮盘赌选择）
    // 如果适应度有负值，需要先做偏移处理
    const minFitness = Math.min(...this.population.map(ind => ind.fitness));
    const offset = minFitness < 0 ? -minFitness + 0.01 : 0;
    const totalFitness = this.population.reduce((sum, ind) => sum + (ind.fitness + offset), 0);
    
    // 轮盘赌选择剩余个体
    if (totalFitness > 0) {
      while (selected.length < GA_CONFIG.POPULATION_SIZE) {
        let random = Math.random() * totalFitness;
        for (const individual of this.population) {
          random -= (individual.fitness + offset);
          if (random <= 0) {
            selected.push(individual.clone());
            break;
          }
        }
      }
    } else {
      // 如果适应度总和为0或负数，使用随机选择
      while (selected.length < GA_CONFIG.POPULATION_SIZE) {
        const randomIndex = Math.floor(Math.random() * this.population.length);
        selected.push(this.population[randomIndex].clone());
      }
    }

    return selected;
  }

  /**
   * 交叉操作（单点交叉）
   */
  crossover(parent1, parent2) {
    if (Math.random() > GA_CONFIG.CROSSOVER_RATE) {
      return [parent1.clone(), parent2.clone()];
    }

    const child1 = new Individual();
    const child2 = new Individual();

    // 按课程分组
    const parent1Groups = this.groupGenesByCourse(parent1);
    const parent2Groups = this.groupGenesByCourse(parent2);

    // 随机选择交叉点
    const crossoverPoint = Math.floor(Math.random() * this.courses.length);

    let courseIndex = 0;
    for (const course of this.courses) {
      const courseKey = this.getCourseKey(course);
      if (courseIndex < crossoverPoint) {
        child1.genes.push(...(parent1Groups.get(courseKey) || []).map(g => g.clone()));
        child2.genes.push(...(parent2Groups.get(courseKey) || []).map(g => g.clone()));
      } else {
        child1.genes.push(...(parent2Groups.get(courseKey) || []).map(g => g.clone()));
        child2.genes.push(...(parent1Groups.get(courseKey) || []).map(g => g.clone()));
      }
      courseIndex++;
    }

    return [child1, child2];
  }

  /**
   * 获取课程的唯一键
   */
  getCourseKey(course) {
    return course._id ? course._id.toString() : `${course.courseCode}-${course.teacherCode}`;
  }

  /**
   * 按课程分组基因
   */
  groupGenesByCourse(individual) {
    const groups = new Map();
    individual.genes.forEach(gene => {
      const courseKey = this.getCourseKey(gene.course);
      if (!groups.has(courseKey)) {
        groups.set(courseKey, []);
      }
      groups.get(courseKey).push(gene.clone());
    });
    return groups;
  }

  /**
   * 变异操作（带模拟退火）
   */
  mutate(individual) {
    if (Math.random() > GA_CONFIG.MUTATION_RATE) {
      return individual;
    }

    const mutated = individual.clone();
    
    // 计算变异概率（基于温度，模拟退火）
    const mutationProbability = Math.min(1, this.temperature / GA_CONFIG.INITIAL_TEMPERATURE);

    // 随机选择一些基因进行变异
    for (let i = 0; i < mutated.genes.length; i++) {
      if (Math.random() < mutationProbability * 0.1) {
        const gene = mutated.genes[i];
        
        // 随机改变时间
        if (Math.random() < 0.5) {
          gene.dayOfWeek = WEEK_DAYS[Math.floor(Math.random() * WEEK_DAYS.length)];
          gene.period = PERIODS[Math.floor(Math.random() * PERIODS.length)];
        }
        
        // 随机改变教室（保持兼容性）
        const compatibleClassrooms = this.classrooms.filter(c => 
          this.isClassroomCompatible(c, gene.course)
        );
        if (compatibleClassrooms.length > 0) {
          gene.classroomCode = compatibleClassrooms[
            Math.floor(Math.random() * compatibleClassrooms.length)
          ].classroomCode;
        }
      }
    }

    return mutated;
  }

  /**
   * 运行遗传算法
   */
  async evolve() {
    console.log('开始遗传算法进化...');
    
    // 初始化种群
    this.initializePopulation();

    // 计算初始适应度
    for (const individual of this.population) {
      this.calculateFitness(individual);
    }

    // 确保有初始最佳个体
    if (this.population.length === 0) {
      throw new Error('种群初始化失败，没有生成任何个体');
    }
    
    this.bestIndividual = [...this.population].sort((a, b) => b.fitness - a.fitness)[0];
    
    if (!this.bestIndividual || this.bestIndividual.genes.length === 0) {
      throw new Error('初始种群中所有个体都没有基因，请检查课程和班级数据');
    }

    // 迭代进化
    for (this.generation = 0; this.generation < GA_CONFIG.MAX_GENERATIONS; this.generation++) {
      try {
        // 选择
        const selected = this.selection();
        
        if (selected.length === 0) {
          console.warn(`第 ${this.generation} 代：选择后没有个体，重新初始化种群`);
          this.initializePopulation();
          for (const individual of this.population) {
            this.calculateFitness(individual);
          }
          continue;
        }

        // 交叉和变异
        const newPopulation = [];
        for (let i = 0; i < selected.length - 1; i += 2) {
          const [child1, child2] = this.crossover(selected[i], selected[i + 1]);
          newPopulation.push(this.mutate(child1));
          newPopulation.push(this.mutate(child2));
        }
        if (selected.length % 2 === 1) {
          newPopulation.push(this.mutate(selected[selected.length - 1]));
        }

        // 确保新种群大小正确
        while (newPopulation.length < GA_CONFIG.POPULATION_SIZE) {
          const randomIndex = Math.floor(Math.random() * selected.length);
          newPopulation.push(selected[randomIndex].clone());
        }
        newPopulation.splice(GA_CONFIG.POPULATION_SIZE);

        // 计算新种群适应度
        for (const individual of newPopulation) {
          this.calculateFitness(individual);
        }

        // 更新种群
        this.population = newPopulation;

        // 更新最佳个体
        const currentBest = [...this.population].sort((a, b) => b.fitness - a.fitness)[0];
        if (!this.bestIndividual || currentBest.fitness > this.bestIndividual.fitness) {
          this.bestIndividual = currentBest.clone();
        }
      } catch (error) {
        console.error(`第 ${this.generation} 代进化出错:`, error);
        // 如果出错，使用当前最佳个体重新初始化种群
        if (this.bestIndividual && this.bestIndividual.genes.length > 0) {
          this.initializePopulation();
          for (const individual of this.population) {
            this.calculateFitness(individual);
          }
        }
      }

      // 降低温度（模拟退火）
      this.temperature *= GA_CONFIG.COOLING_RATE;

      // 动态调整权重（根据进化情况）
      if (this.generation % 50 === 0 && this.generation > 0) {
        this.adjustWeights();
      }

      // 输出进度
      if (this.generation % 20 === 0) {
        console.log(`第 ${this.generation} 代: 最佳适应度=${this.bestIndividual.fitness.toFixed(4)}, ` +
                   `冲突率=${this.bestIndividual.conflictRate.toFixed(4)}, ` +
                   `资源利用率=${this.bestIndividual.resourceUtilization.toFixed(4)}`);
      }

      // 提前终止条件（如果冲突率为0且适应度足够高）
      if (this.bestIndividual && this.bestIndividual.conflictRate === 0 && this.bestIndividual.fitness > 0.95) {
        console.log(`提前终止：在第 ${this.generation} 代找到最优解`);
        break;
      }
    }

    console.log('遗传算法进化完成');
    
    // 确保返回最佳个体有数据
    if (!this.bestIndividual || this.bestIndividual.genes.length === 0) {
      console.error('警告：最佳个体没有基因，使用种群中第一个有基因的个体');
      const validIndividual = this.population.find(ind => ind.genes.length > 0);
      if (validIndividual) {
        this.bestIndividual = validIndividual.clone();
      } else {
        throw new Error('遗传算法未能生成有效的课表方案');
      }
    }
    
    return this.bestIndividual;
  }

  /**
   * 动态调整权重
   */
  adjustWeights() {
    // 根据当前最佳个体的指标动态调整权重
    const conflictWeight = this.bestIndividual.conflictRate;
    
    if (conflictWeight > 0.3) {
      // 冲突率高，增加冲突率权重
      GA_CONFIG.ALPHA = Math.min(0.8, GA_CONFIG.ALPHA + 0.05);
      GA_CONFIG.BETA = Math.max(0.1, GA_CONFIG.BETA - 0.025);
      GA_CONFIG.GAMMA = Math.max(0.05, GA_CONFIG.GAMMA - 0.025);
    } else if (conflictWeight < 0.1) {
      // 冲突率低，可以关注其他指标
      GA_CONFIG.ALPHA = Math.max(0.4, GA_CONFIG.ALPHA - 0.05);
      GA_CONFIG.BETA = Math.min(0.4, GA_CONFIG.BETA + 0.025);
      GA_CONFIG.GAMMA = Math.min(0.2, GA_CONFIG.GAMMA + 0.025);
    }

    // 归一化
    const total = GA_CONFIG.ALPHA + GA_CONFIG.BETA + GA_CONFIG.GAMMA;
    GA_CONFIG.ALPHA /= total;
    GA_CONFIG.BETA /= total;
    GA_CONFIG.GAMMA /= total;
  }

  /**
   * 将最佳个体转换为CourseTable数据
   */
  convertToCourseTable(bestIndividual) {
    const courseTableEntries = [];

    bestIndividual.genes.forEach(gene => {
      // 计算日期（基于开学日期）
      let courseDate;
      if (this.startDate) {
        courseDate = new Date(this.startDate);
        // 设置为该周的第一天（周一）
        const dayOfWeek = courseDate.getDay(); // 0=周日, 1=周一, ...
        const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // 调整到周一
        courseDate.setDate(courseDate.getDate() + mondayOffset);
      } else {
        // 如果没有开学日期，使用当前日期作为第一周的第一天
        courseDate = new Date();
        const dayOfWeek = courseDate.getDay();
        const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
        courseDate.setDate(courseDate.getDate() + mondayOffset);
      }
      
      // 加上周次和星期几的偏移
      courseDate.setDate(courseDate.getDate() + (gene.week - 1) * 7 + (gene.dayOfWeek - 1));

      // 查找教室和班级信息
      const classroom = this.classrooms.find(c => c.classroomCode === gene.classroomCode);
      const classInfo = this.classes.get(gene.classCode);

      if (classroom && classInfo) {
        courseTableEntries.push({
          taskId: this.taskId,
          week: gene.week,
          datetime: courseDate,
          classPeriod: gene.period,
          courseCode: gene.course.courseCode,
          courseName: gene.course.courseName,
          teacherCode: gene.course.teacherCode,
          teacherName: gene.course.teacherName,
          classroomCode: classroom.classroomCode,
          classroomName: classroom.classroomName,
          level: classroom.level || 0,
          teachingBuilding: classroom.teachingBuilding || '',
          classCode: gene.classCode,
          className: classInfo.className || gene.classCode
        });
      }
    });

    return courseTableEntries;
  }
}

