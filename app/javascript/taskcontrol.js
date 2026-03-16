// taskcontrol.js
import m from 'mithril';

/* =========================================================================
   Endpoint helpers
   ========================================================================= */
const ENDPOINTS = {
  ORDERS: (taskId) => `/api/1.0/tasks/${encodeURIComponent(taskId)}/orders`,
};

function csrfToken() {
  const el = document.querySelector('meta[name="csrf-token"]');
  return el ? el.getAttribute('content') : null;
}

/* =========================================================================
   Header
   ========================================================================= */
   const Header = {
    view: function () {
        return m('div', { class: 'header-area' }, [
            m('div.header-top', [
                m('h2', {}, 'Task Control')
            ]),
            m('div.header-bottom', [
                m('p', { class: 'bd-lead' }, "This page allows user to call certain set of commands on the test containers. For more details, please contact CI team.")
            ])
        ]);
    }
};

/* =========================================================================
   StatusBar
   ========================================================================= */
const StatusBar = {
  view: () => {
    const { message, type } = window.Taskcontrol.status || {};
    if (!message) return null;
    const classes = { success: 'alert-success', info: 'alert-primary', danger: 'alert-danger' };
    return m('div',
      { class: `alert ${classes[type] || 'alert-primary'} d-flex align-items-center alert-box`, role: 'alert' },
      [ m('div', message) ]
    );
  }
};

/* =========================================================================
   Left column: Edit area (form + buttons)
   ========================================================================= */
const TaskInputs = {
  view: () => {
    const S = window.Taskcontrol;
    const title = 'Request';
    return m('div.edit-area', [
      m('h2', { style: { textAlign: 'center', marginTop: 'revert' } }, title),

      // Task ID
      m('div.form-group', [
        m('label.form-label', { for: 'task-id' }, 'Task ID'),
        m('input#task-id.form-control[type=text][placeholder=123456]', {
          value: S.form.taskId,
          oninput: (e) => { S.form.taskId = e.target.value.trim(); }
        })
      ]),

      // Order kind
      m('div.form-group', [
        m('label.form-label', { for: 'order-kind' }, 'Order'),
        m('select#order-kind.form-select', {
          value: S.form.kind,
          onchange: (e) => { S.form.kind = e.target.value; }
        }, S.KINDS.map(k => m('option', { value: k.value }, k.label)))
      ]),

      // description
      m('div.form-group', [
        m('label.form-label', { for: 'description' }, 'description (JSON or plain text, optional)'),
        m('textarea#description.form-control[rows=4]', {
          placeholder: '{"args":["echo","hi"]}',
          value: S.form.description,
          oninput: (e) => { S.form.description = e.target.value; }
        })
      ]),

      // Controls
      m('div.control-area', [
        m('button', {
          class: `btn btn-primary ${S.isSending ? 'disabled' : ''}`,
          disabled: S.isSending || !S.form.taskId,
          onclick: S.createOrder
        }, S.isSending ? 'Submitting…' : 'Submit Order'),
      ])
    ]);
  }
};

/* =========================================================================
   Right column: Top panel
   - Shows Order Response by default
   - If logs are being fetched (one-shot or follow), this same panel shows Logs
   ========================================================================= */
const RightTopPanel = {
  view: () => {
    const order_status = window.task_order_statuses?.data?.status || "open"
    const order_message = window.task_order_statuses?.data?.message || "none"
    const S = window.Taskcontrol;
    const showingResponse = !!window.task_order_statuses;

    const title = 'Response';
    const content = showingResponse
    ? ("Status:"+order_status+"\n"+"Message:"+order_message)
    : (S.result ? JSON.stringify(S.result, null, 2) : '—');


    return m('div.display-area', [
      m(StatusBar),
      m('h2', { style: { textAlign: 'center', marginTop: 'revert' } }, title),
      m('pre.result-area', content)
    ]);
  }
};

/* =========================================================================
   Page layout (Edit area left/top, Right panel top)
   ========================================================================= */
const Page = {
  view: () =>
    m('div.container-area', [
      m(Header),
      m('div.main-content', [
        m('div.column-left',  [ m(TaskInputs) ]),
        m('div.column-right', [ m(RightTopPanel) ])
      ])
    ])
};

/* =========================================================================
   State + actions
   ========================================================================= */
window.Taskcontrol = {
  KINDS: [
    { value: 'stop',    label: 'Stop' },
    { value: 'exec',    label: 'Exec (run in container)' },
    { value: 'logs',    label: 'Fetch logs' },
    { value: 'pause',    label: 'Pause container' },
    { value: 'resume',    label: 'Resume container' }
  ],

  form: {
    taskId: (window.task && window.task.id) || '',
    kind: 'restart',
    description: ''
  },

  result: null,
  logs: '',
  following: false,
  isSending: false,
  isFetchingLogs: false,
  followTimer: null,
  lastLogCursor: null,
  status: { message: '', type: '' }, // 'success' | 'info' | 'danger'

  updateStatus(msg, type) { this.status = { message: msg, type }; },

  parseSafe(str) { try { return JSON.parse(str); } catch { return str; } },

  /* Create order (Rails) */
  createOrder() {
    const S = window.Taskcontrol;
    if (!S.form.taskId) return;

    S.isSending = true;
    S.result = null;
    S.updateStatus('Submitting order…', 'info');

    const body = {
      order: {
        token: Date.now(),
        kind: S.form.kind,
        description: (S.form.description && S.form.description.trim())
          ? S.parseSafe(S.form.description)
          : null
      }
    };

    const headers = {};
    const token = csrfToken();
    if (token) headers['X-CSRF-Token'] = token;

    m.request({
      method: 'POST',
      url: ENDPOINTS.ORDERS(S.form.taskId),
      body,
      headers
    })
      .then((res) => {
        S.result = res;
        console.log(res);
        router.navigate("?task_order_id="+res.id);
        S.updateStatus('Order created successfully.', 'success');

      })
      .catch((err) => {
        console.log(err);
        S.updateStatus('Order submission failed', 'danger');
      })
      .finally(() => {
        S.isSending = false;
      });
  },

  onremove() {
    if (this.followTimer) clearInterval(this.followTimer);
  },

  view: () => m(Page)
};
