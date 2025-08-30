// Analytics Tracking System for Freemium Conversion
// Tracks user behavior and triggers for optimization

class FreemiumAnalytics {
  constructor(userId, tier = 'free_starter_kit') {
    this.userId = userId;
    this.tier = tier;
    this.events = [];
    this.progress = {
      module1: 0,
      calculatorUses: 0,
      communityPosts: 0,
      daysActive: 0,
      emailOpens: 0,
      upgradeShown: 0,
      upgradeClicked: 0
    };
    this.triggers = new Set();
    this.init();
  }

  init() {
    // Track page visibility for session duration
    this.trackPageVisibility();
    
    // Track scroll depth for engagement
    this.trackScrollDepth();
    
    // Track time on page
    this.sessionStart = Date.now();
  }

  // Core tracking methods
  track(event, properties = {}) {
    const eventData = {
      userId: this.userId,
      event,
      properties: {
        ...properties,
        tier: this.tier,
        timestamp: new Date().toISOString(),
        sessionId: this.getSessionId(),
        userAgent: navigator.userAgent,
        url: window.location.href
      }
    };

    // Store locally
    this.events.push(eventData);
    
    // Send to backend
    this.sendToBackend(eventData);
    
    // Update progress
    this.updateProgress(event, properties);
    
    // Check for triggers
    this.checkTriggers(event, properties);
    
    // Send to third-party analytics
    this.sendToThirdParty(eventData);
  }

  // Freemium-specific tracking methods
  trackFreeSignup(source, campaign) {
    this.track('free_signup', {
      source,
      campaign,
      conversionFunnel: 'top_of_funnel'
    });
  }

  trackModuleProgress(module, percentage) {
    this.track('module_progress', {
      module,
      percentage,
      previousPercentage: this.progress[module] || 0
    });
    
    if (percentage === 100) {
      this.track('module_completed', { module });
    }
  }

  trackCalculatorUse(calculationType, result) {
    this.track('calculator_used', {
      type: calculationType,
      result,
      totalUses: this.progress.calculatorUses + 1
    });
  }

  trackUpgradeShown(trigger, offer) {
    this.track('upgrade_shown', {
      trigger,
      offerType: offer.targetTier,
      discount: offer.discount,
      timing: offer.timeLimit
    });
  }

  trackUpgradeClicked(trigger, offer) {
    this.track('upgrade_clicked', {
      trigger,
      offerType: offer.targetTier,
      discount: offer.discount,
      conversionFunnel: 'upgrade_intent'
    });
  }

  trackUpgradeCompleted(tier, amount, paymentMethod) {
    this.track('upgrade_completed', {
      fromTier: this.tier,
      toTier: tier,
      amount,
      paymentMethod,
      conversionFunnel: 'converted',
      daysToConvert: this.getDaysActive()
    });
  }

  trackEmailOpen(campaign, sequence) {
    this.track('email_opened', {
      campaign,
      sequence,
      totalOpens: this.progress.emailOpens + 1
    });
  }

  trackCommunityActivity(action, content) {
    this.track('community_activity', {
      action, // 'post', 'comment', 'like', 'share'
      content,
      totalPosts: this.progress.communityPosts + (action === 'post' ? 1 : 0)
    });
  }

  // Progress tracking
  updateProgress(event, properties) {
    switch (event) {
      case 'module_progress':
        this.progress[properties.module] = properties.percentage;
        break;
      case 'calculator_used':
        this.progress.calculatorUses++;
        break;
      case 'community_activity':
        if (properties.action === 'post') {
          this.progress.communityPosts++;
        }
        break;
      case 'email_opened':
        this.progress.emailOpens++;
        break;
      case 'upgrade_shown':
        this.progress.upgradeShown++;
        break;
      case 'upgrade_clicked':
        this.progress.upgradeClicked++;
        break;
    }
    
    // Update daily activity
    this.updateDailyActivity();
  }

  // Trigger detection for conversion optimization
  checkTriggers(event, properties) {
    const triggerChecks = {
      // Module completion trigger
      module_1_completed: () => {
        return event === 'module_completed' && properties.module === 'module1';
      },
      
      // Calculator usage trigger
      calculator_used_3_times: () => {
        return event === 'calculator_used' && this.progress.calculatorUses >= 3;
      },
      
      // High engagement trigger
      high_engagement: () => {
        return this.progress.daysActive >= 3 && 
               this.progress.module1 >= 50 &&
               this.progress.calculatorUses >= 2;
      },
      
      // Community engagement trigger
      community_engaged: () => {
        return this.progress.communityPosts >= 3 || 
               (event === 'community_activity' && this.progress.daysActive >= 7);
      },
      
      // Email engagement trigger
      email_engaged: () => {
        return this.progress.emailOpens >= 5;
      },
      
      // Time-based triggers (handled by backend)
      day_3_trigger: () => this.getDaysActive() >= 3,
      day_7_trigger: () => this.getDaysActive() >= 7,
      day_14_trigger: () => this.getDaysActive() >= 14
    };

    // Check all triggers
    for (const [triggerName, check] of Object.entries(triggerChecks)) {
      if (check() && !this.triggers.has(triggerName)) {
        this.triggers.add(triggerName);
        this.fireTrigger(triggerName);
      }
    }
  }

  fireTrigger(triggerName) {
    this.track('trigger_fired', {
      trigger: triggerName,
      userProgress: { ...this.progress },
      daysActive: this.getDaysActive()
    });

    // Dispatch custom event for UI to handle
    window.dispatchEvent(new CustomEvent('freemiumTrigger', {
      detail: {
        trigger: triggerName,
        userId: this.userId,
        progress: this.progress
      }
    }));
  }

  // Conversion funnel analysis
  getFunnelStage() {
    if (this.tier !== 'free_starter_kit') return 'converted';
    if (this.progress.upgradeClicked > 0) return 'upgrade_intent';
    if (this.progress.upgradeShown > 0) return 'upgrade_aware';
    if (this.progress.module1 > 0) return 'engaged';
    return 'signed_up';
  }

  getConversionScore() {
    let score = 0;
    
    // Module progress (0-30 points)
    score += Math.min(30, this.progress.module1 * 0.3);
    
    // Calculator usage (0-20 points)
    score += Math.min(20, this.progress.calculatorUses * 5);
    
    // Community activity (0-15 points)
    score += Math.min(15, this.progress.communityPosts * 3);
    
    // Email engagement (0-15 points)
    score += Math.min(15, this.progress.emailOpens * 2);
    
    // Days active (0-20 points)
    score += Math.min(20, this.getDaysActive() * 2);
    
    return Math.round(score);
  }

  // Utility methods
  getDaysActive() {
    const signupDate = new Date(localStorage.getItem(`signup_${this.userId}`));
    const today = new Date();
    return Math.floor((today - signupDate) / (1000 * 60 * 60 * 24));
  }

  getSessionId() {
    if (!this.sessionId) {
      this.sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    return this.sessionId;
  }

  updateDailyActivity() {
    const today = new Date().toDateString();
    const lastActive = localStorage.getItem(`lastActive_${this.userId}`);
    
    if (lastActive !== today) {
      localStorage.setItem(`lastActive_${this.userId}`, today);
      this.progress.daysActive = this.getDaysActive();
    }
  }

  // Advanced tracking
  trackPageVisibility() {
    let isVisible = true;
    let visibilityStart = Date.now();

    const handleVisibilityChange = () => {
      if (document.hidden && isVisible) {
        // Page became hidden
        isVisible = false;
        this.track('page_visibility', {
          action: 'hidden',
          visibleDuration: Date.now() - visibilityStart
        });
      } else if (!document.hidden && !isVisible) {
        // Page became visible
        isVisible = true;
        visibilityStart = Date.now();
        this.track('page_visibility', {
          action: 'visible'
        });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
  }

  trackScrollDepth() {
    let maxScroll = 0;
    const milestones = [25, 50, 75, 90, 100];
    const reached = new Set();

    const handleScroll = () => {
      const scrollTop = window.pageYOffset;
      const documentHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPercent = Math.round((scrollTop / documentHeight) * 100);
      
      if (scrollPercent > maxScroll) {
        maxScroll = scrollPercent;
        
        // Check milestones
        milestones.forEach(milestone => {
          if (scrollPercent >= milestone && !reached.has(milestone)) {
            reached.add(milestone);
            this.track('scroll_depth', {
              milestone,
              totalScroll: scrollPercent
            });
          }
        });
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
  }

  // Backend communication
  async sendToBackend(eventData) {
    try {
      await fetch('/api/analytics/track', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventData)
      });
    } catch (error) {
      console.error('Analytics tracking error:', error);
      // Queue for retry
      this.queueForRetry(eventData);
    }
  }

  // Third-party analytics integration
  sendToThirdParty(eventData) {
    // Google Analytics 4
    if (window.gtag) {
      window.gtag('event', eventData.event, {
        event_category: 'freemium',
        event_label: eventData.properties.tier,
        custom_parameters: eventData.properties
      });
    }

    // Facebook Pixel
    if (window.fbq) {
      window.fbq('trackCustom', eventData.event, eventData.properties);
    }

    // Mixpanel
    if (window.mixpanel) {
      window.mixpanel.track(eventData.event, eventData.properties);
    }
  }

  queueForRetry(eventData) {
    const queue = JSON.parse(localStorage.getItem('analyticsQueue') || '[]');
    queue.push(eventData);
    localStorage.setItem('analyticsQueue', JSON.stringify(queue));
  }

  // Export data for analysis
  exportData() {
    return {
      userId: this.userId,
      tier: this.tier,
      progress: this.progress,
      triggers: Array.from(this.triggers),
      funnelStage: this.getFunnelStage(),
      conversionScore: this.getConversionScore(),
      events: this.events,
      daysActive: this.getDaysActive()
    };
  }
}

// React Hook for easy integration
export const useFreemiumAnalytics = (userId, tier) => {
  const analyticsRef = useRef(null);

  useEffect(() => {
    if (!analyticsRef.current) {
      analyticsRef.current = new FreemiumAnalytics(userId, tier);
    }
  }, [userId, tier]);

  const track = useCallback((event, properties) => {
    analyticsRef.current?.track(event, properties);
  }, []);

  const getProgress = useCallback(() => {
    return analyticsRef.current?.progress || {};
  }, []);

  const getConversionScore = useCallback(() => {
    return analyticsRef.current?.getConversionScore() || 0;
  }, []);

  return {
    track,
    getProgress,
    getConversionScore,
    analytics: analyticsRef.current
  };
};

// Conversion prediction algorithm
export class ConversionPredictor {
  static predict(userProgress, daysActive) {
    let score = 0;
    
    // Module completion weight: 40%
    const moduleWeight = 0.4;
    score += (userProgress.module1 / 100) * moduleWeight;
    
    // Engagement weight: 30%
    const engagementWeight = 0.3;
    const engagementScore = Math.min(1, (
      (userProgress.calculatorUses * 0.2) +
      (userProgress.communityPosts * 0.15) +
      (userProgress.emailOpens * 0.05)
    ));
    score += engagementScore * engagementWeight;
    
    // Time factor weight: 20%
    const timeWeight = 0.2;
    const timeScore = Math.min(1, daysActive / 14); // 14 days to full score
    score += timeScore * timeWeight;
    
    // Upgrade awareness weight: 10%
    const awarenessWeight = 0.1;
    const awarenessScore = Math.min(1, userProgress.upgradeShown * 0.3);
    score += awarenessScore * awarenessWeight;
    
    return Math.round(score * 100); // Return as percentage
  }
  
  static getRecommendation(score) {
    if (score >= 80) return 'high_intent';
    if (score >= 60) return 'warm_lead';
    if (score >= 40) return 'nurture_needed';
    if (score >= 20) return 'early_stage';
    return 'cold_lead';
  }
}

export default FreemiumAnalytics;