
// Severity is the only strong color in the UI: critical and high stand out,
// medium and low stay neutral so the eye goes to what is urgent.
export const severityConfig = {
    critical: 'danger' ,
    high:     'warn' ,
    medium:   'secondary' ,
    low:      'secondary'
};

// Order used to sort issue lists (most urgent first).
export const severityRank = { critical: 0, high: 1, medium: 2, low: 3 };

// Status is shown as a colored dot + text, not as a second pill.
export const statusConfig = {
    open:           'danger' ,
    in_progress:    'warn' ,
    on_hold:        'secondary',
    closed:         'success',
    cancelled:      'secondary'
};

export const statusDotColor = {
    open:        '#C2410C',
    in_progress: '#1F5F99',
    on_hold:     '#8A94A0',
    closed:      '#2F855A'
};

// Status badge: icon + text + tint, so status never depends on color alone.
export const statusBadge = {
    open:        { icon: 'pi pi-inbox',        fg: '#9A3412', bg: '#FDF0E7', border: '#F3C9AE' },
    in_progress: { icon: 'pi pi-sync',         fg: '#1A4F80', bg: '#EAF2FB', border: '#B9D2EC' },
    on_hold:     { icon: 'pi pi-pause-circle', fg: '#4B5563', bg: '#F1F3F5', border: '#D5DAE0' },
    closed:      { icon: 'pi pi-check-circle', fg: '#22683F', bg: '#E8F5EE', border: '#B5DCC6' },
    cancelled:   { icon: 'pi pi-ban',          fg: '#6B7280', bg: '#F5F5F5', border: '#D4D4D4' }
};
