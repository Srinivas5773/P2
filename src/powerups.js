/* ==========================================================================
   POWER-UP & COMBO SURGE ENGINE
   Manages game power-ups: Freeze Time, Instant Solve Nuke, Score Multiplier Surge,
   and Safety Shield with cooldowns, active durations, and event dispatch.
   ========================================================================== */

class PowerupManager {
    constructor(stateStore) {
        this.state = stateStore || null;
        this.inventory = {
            freeze: { count: 1, duration: 5000, cooldown: 15000, active: false, activeUntil: 0, lastUsed: 0 },
            nuke: { count: 1, cooldown: 20000, active: false, lastUsed: 0 },
            multiplier: { count: 2, duration: 8000, factor: 2, cooldown: 12000, active: false, activeUntil: 0, lastUsed: 0 },
            shield: { count: 1, active: false, charges: 1, cooldown: 25000, lastUsed: 0 }
        };
        this.listeners = new Map();
    }

    on(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }
        this.listeners.get(event).push(callback);
    }

    emit(event, data) {
        if (this.listeners.has(event)) {
            this.listeners.get(event).forEach(cb => cb(data));
        }
    }

    getInventory(type) {
        if (type) return this.inventory[type] || null;
        return this.inventory;
    }

    addCharge(type, amount = 1) {
        if (this.inventory[type]) {
            this.inventory[type].count += amount;
            this.emit('inventory:update', { type, count: this.inventory[type].count });
            return this.inventory[type].count;
        }
        return 0;
    }

    activate(type, now = Date.now()) {
        const item = this.inventory[type];
        if (!item) return { success: false, reason: 'invalid_type' };

        if (item.count <= 0) {
            return { success: false, reason: 'no_charges' };
        }

        if (now - item.lastUsed < (item.cooldown || 0) && item.lastUsed > 0) {
            const remainingCooldown = (item.cooldown - (now - item.lastUsed)) / 1000;
            return { success: false, reason: 'on_cooldown', remaining: remainingCooldown };
        }

        item.count--;
        item.lastUsed = now;

        if (type === 'freeze') {
            item.active = true;
            item.activeUntil = now + item.duration;
            this.emit('powerup:freeze', { duration: item.duration });
        } else if (type === 'nuke') {
            this.emit('powerup:nuke', { instantSolve: true });
        } else if (type === 'multiplier') {
            item.active = true;
            item.activeUntil = now + item.duration;
            this.emit('powerup:multiplier', { factor: item.factor, duration: item.duration });
        } else if (type === 'shield') {
            item.active = true;
            item.charges = 1;
            this.emit('powerup:shield', { active: true });
        }

        this.emit('powerup:activated', { type, item });
        return { success: true, type, remainingCharges: item.count };
    }

    update(now = Date.now()) {
        // Check Freeze expiry
        if (this.inventory.freeze.active && now >= this.inventory.freeze.activeUntil) {
            this.inventory.freeze.active = false;
            this.emit('powerup:freeze_end');
        }

        // Check Multiplier expiry
        if (this.inventory.multiplier.active && now >= this.inventory.multiplier.activeUntil) {
            this.inventory.multiplier.active = false;
            this.emit('powerup:multiplier_end');
        }
    }

    isFreezeActive(now = Date.now()) {
        return this.inventory.freeze.active && now < this.inventory.freeze.activeUntil;
    }

    getMultiplier(now = Date.now()) {
        if (this.inventory.multiplier.active && now < this.inventory.multiplier.activeUntil) {
            return this.inventory.multiplier.factor;
        }
        return 1;
    }

    consumeShield() {
        if (this.inventory.shield.active && this.inventory.shield.charges > 0) {
            this.inventory.shield.charges--;
            if (this.inventory.shield.charges <= 0) {
                this.inventory.shield.active = false;
            }
            this.emit('powerup:shield_used');
            return true;
        }
        return false;
    }

    reset() {
        this.inventory.freeze.active = false;
        this.inventory.freeze.count = 1;
        this.inventory.nuke.count = 1;
        this.inventory.multiplier.active = false;
        this.inventory.multiplier.count = 2;
        this.inventory.shield.active = false;
        this.inventory.shield.count = 1;
        this.emit('powerup:reset');
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PowerupManager };
}
if (typeof window !== 'undefined') {
    window.PowerupManager = PowerupManager;
}
