import m from 'mithril';
import jsyaml from './js-yaml';

/* --------------------------
   UI Components
   -------------------------- */

const Header = {
    view: function () {
        return m('div', { class: 'header-area' }, [
            m('div.header-top', [
                m('h2', {}, 'Execution Control')
            ]),
            m('div.header-bottom', [
                m('p', { class: 'bd-lead' }, "This page allows users to create executions with desired parameters on Schedy. For further information, please check documentation in the project Gitlab.")
            ])
        ]);
    }
};

const StatusBar = {
    view: function () {
        const st = window.Executioncontrol.status;
        if (!st.message) return null;

        let alertClass = '';
        let svgMarkup = '';

        switch (st.type) {
            case 'success':
                alertClass = 'alert-success';
                svgMarkup = `
                    <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" class="bi flex-shrink-0 me-2" viewBox="0 0 16 16" width="24" height="24" role="img" aria-label="Success:">
                        <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zm-3.97-3.03a.75.75 0 0 0-1.08.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-.01-1.05z"></path>
                    </svg>`;
                break;
            case 'info':
                alertClass = 'alert-primary';
                svgMarkup = `
                    <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" class="bi flex-shrink-0 me-2" viewBox="0 0 16 16" width="24" height="24" role="img" aria-label="Info:">
                        <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zm.93-9.412-1 4.705c-.07.34.029.533.304.533.194 0 .487-.07.686-.246l-.088.416c-.287.346-.92.598-1.465.598-.703 0-1.002-.422-.808-1.319l.738-3.468c.064-.293.006-.399-.287-.47l-.451-.081.082-.381 2.29-.287zM8 5.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2z"></path>
                    </svg>`;
                break;
            case 'danger':
                alertClass = 'alert-danger';
                svgMarkup = `
                    <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" class="bi flex-shrink-0 me-2" viewBox="0 0 16 16" width="24" height="24" role="img" aria-label="Danger:">
                        <path d="M8.982 1.566a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767L8.982 1.566zM8 5c.535 0 .954.462.9.995l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995A.905.905 0 0 1 8 5zm.002 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"></path>
                    </svg>`;
                break;
            default:
                alertClass = 'alert-primary';
                svgMarkup = '';
        }

        return m('div', { class: `alert ${alertClass} alert-box`, role: 'alert' }, [
            m('div', { class: 'alert-inner' }, [
                m('div', { class: 'alert-left' }, [
                    m.trust(svgMarkup),
                    m('div', { class: 'alert-message' }, st.message)
                ]),
                m('button', {
                    type: 'button',
                    class: 'btn-close',
                    title: 'Dismiss',
                    onclick: () => window.Executioncontrol.clearStatus()
                }, '')
            ])
        ]);
    }
};

const ControlButton = {
    view: function () {
        const st = window.Executioncontrol.uploadState;
        const busy = st !== 'idle';

        const label =
            st === 'uploading' ? 'Uploading…' :
            st === 'processing' ? 'Processing…' :
            'Upload';

        return m('div', { class: 'control-area' }, [
            m('button', {
                class: `btn btn-primary upload-button ${busy ? 'disabled' : ''}`,
                disabled: busy,
                onclick: window.Executioncontrol.uploadYaml
            }, [
                busy ? m('span', { class: 'spinner-border spinner-border-sm', role: 'status', 'aria-hidden': 'true' }) : null,
                ' ',
                label
            ])
        ]);
    }
};

const YamlInput = {
    view: function () {
        const validating = window.Executioncontrol.validateState === 'validating';

        return m('div', { class: 'edit-area' }, [
            m('div', { class: 'button-group control-buttons' }, [
                m('button', {
                    class: 'btn btn-outline-primary',
                    disabled: validating,
                    onclick: () => window.Executioncontrol.validateYamlAsync()
                }, [
                    validating ? m('span', { class: 'spinner-border spinner-border-sm', role: 'status', 'aria-hidden': 'true' }) : null,
                    ' ',
                    validating ? 'Validating…' : 'Validate YAML'
                ]),

                m('a', {
                    class: 'btn btn-outline-primary',
                    onclick: () => {
                        const padID = prompt('Enter the Etherpad ID:');
                        if (padID) window.Executioncontrol.importFromEtherpad(padID);
                    }
                }, 'Import from Etherpad'),

                m('a', {
                    class: 'btn btn-outline-primary',
                    onclick: () => {
                        const hookID = prompt('Enter the Schedy Hook ID:');
                        if (hookID) window.Executioncontrol.importFromSchedy(hookID);
                    }
                }, 'Import from Schedy Hook'),

                m(ControlButton)
            ]),

            m('div', { class: 'status-row' }, [ m(StatusBar) ]),

            m('textarea', {
                class: 'yaml-textarea',
                placeholder: 'Enter YAML content here...',
                oninput: (e) => {
                    window.Executioncontrol.yamlContent = e.target.value;
                    window.Executioncontrol.updateDisplay();
                    if (window.Executioncontrol.updateInputs) window.Executioncontrol.updateInputs();

                    clearTimeout(window.Executioncontrol.validationTimer);
                    window.Executioncontrol.validationTimer = setTimeout(() => {
                        window.Executioncontrol.validateYamlInternal({ quiet: true });
                    }, 300);
                },
                value: window.Executioncontrol.yamlContent
            })
        ]);
    }
};

const InputGroup = {
    view: function (vnode) {
        const { label, tooltip, placeholder, id, buttonLabel, onApply, inputType } = vnode.attrs;

        return m('div', { class: 'form-group mb-3' }, [
            m('label', { class: 'form-label label', for: id }, [
                label,
                m('span', {
                    class: 'ms-2 bi-info-circle',
                    title: tooltip,
                    style: { cursor: 'pointer', display: 'inline-block' }
                }, [
                    m.trust(`
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi" viewBox="0 0 16 16">
                          <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16"/>
                          <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0"/>
                        </svg>
                    `)
                ])
            ]),

            m('div', { class: 'input-group' }, [
                m(inputType, { class: 'form-control', id: id, placeholder: placeholder }),
                m('button', {
                    class: 'btn btn-outline-primary',
                    type: 'button',
                    onclick: () => {
                        const el = document.getElementById(id);
                        const value = el ? el.value : '';
                        onApply(value);
                    }
                }, buttonLabel || 'Apply')
            ])
        ]);
    }
};

const ValueInput = {
    view: function () {
        return m('div', { class: 'container mt-4' }, [
            m(InputGroup, {
                label: 'Event Type',
                tooltip: 'Enter the type of the event, e.g., "manual".',
                placeholder: 'e.g., manual',
                id: 'event_type',
                buttonLabel: 'Apply',
                inputType: 'input',
                onApply: (value) => window.Executioncontrol.pushFieldToYaml('event_type', value)
            }),

            m(InputGroup, {
                label: 'Triggering Package',
                tooltip: 'Enter the package triggering the event, e.g., "wearable-hub-application".',
                placeholder: 'e.g., wearable-hub-application',
                id: 'triggering_package',
                buttonLabel: 'Apply',
                inputType: 'input',
                onApply: (value) => window.Executioncontrol.pushFieldToYaml('triggering_package', value)
            }),

            m(InputGroup, {
                label: 'Schedy Tags',
                tooltip: 'Enter tags for the schedy execution, e.g., {"author":"admin"}.',
                placeholder: 'e.g., {"author":"admin"}',
                id: 'schedy_tags',
                buttonLabel: 'Apply',
                inputType: 'input',
                onApply: (value) => window.Executioncontrol.pushFieldToYaml('schedy_execution_tags', value)
            }),

            m(InputGroup, {
                label: 'Repositories',
                tooltip: 'Enter list of repositories which will be used for the execution.',
                placeholder: "e.g. [RPM repositories URLs like 'https://repo1.example.com', 'https://repo2.example.com']",
                id: 'repositories',
                buttonLabel: 'Apply',
                inputType: 'textarea',
                onApply: (value) => window.Executioncontrol.pushFieldToYaml('repositories', value)
            })
        ]);
    }
};

const YamlPreview = {
    view: function () {
        return m('div', { class: 'display-area' }, [
            m('h2', { style: { "text-align": 'center', "margin-top": "revert" } }, 'YAML Preview'),
            m('div', { class: 'yaml-display', 'aria-hidden': 'true' })
        ]);
    }
};

const Modal = {
    view: function () {
        return m('div', { class: `modal ${window.Executioncontrol.isModalVisible ? '' : 'hidden'}` }, [
            m('div', { class: 'modal-content' }, [
                m('p', {}, window.Executioncontrol.modalMessage),
                m('button', {
                    class: 'btn btn-primary',
                    onclick: () => {
                        window.Executioncontrol.isModalVisible = false;
                        window.Executioncontrol.redrawNow();
                    }
                }, 'Close')
            ])
        ]);
    }
};

/* --------------------------
   App State + Actions
   -------------------------- */

window.Executioncontrol = {
    oncreate: function () {
        window.Executioncontrol.updateDisplay();
    },

    view: function () {
        return m('div', { class: 'container-area' }, [
            m(Header),
            m('div', { class: 'main-content' }, [
                m('div', { class: 'column-left' }, [
                    m(ValueInput),
                    m(YamlPreview)
                ]),
                m('div', { class: 'column-right' }, [
                    m(YamlInput)
                ]),
            ]),
            m(Modal)
        ]);
    },

    // ✅ central redraw helper (since m.redraw is not available)
    redrawNow: function () {
        if (typeof window.redraw === 'function') window.redraw();
        // force repaint on next frame too (helps with "only updates after DevTools")
        requestAnimationFrame(() => {
            if (typeof window.redraw === 'function') window.redraw();
        });
    },

    updateDisplay: function () {
        const displayDiv = document.querySelector('.yaml-display');
        if (!displayDiv) return;

        if ((window.Executioncontrol.yamlContent || '').trim().length < 1) {
            displayDiv.innerHTML = `<div class="empty-yaml">No YAML content to display</div>`;
            return;
        }

        const formattedContent = window.Executioncontrol.yamlContent
            .replace(/ /g, '<span class="space">·</span>')
            .replace(/\t/g, '<span class="tab">⇥</span>');

        displayDiv.innerHTML = `<pre>${formattedContent}</pre>`;
    },

    yamlContent: '',
    modalMessage: '',
    isModalVisible: false,

    uploadState: 'idle',        // 'idle' | 'uploading' | 'processing'
    uploadProcessingTimer: null,

    validateState: 'idle',      // 'idle' | 'validating'
    validationTimer: null,
    lastYamlOk: null,

    status: { message: '', type: '' },

    updateStatus: function (message, type) {
        window.Executioncontrol.status.message = message;
        window.Executioncontrol.status.type = type;
        window.Executioncontrol.redrawNow();
    },

    clearStatus: function () {
        window.Executioncontrol.status.message = '';
        window.Executioncontrol.status.type = '';
        window.Executioncontrol.redrawNow();
    },

    setUploadState: function (state) {
        window.Executioncontrol.uploadState = state;
        window.Executioncontrol.redrawNow();
    },

    clearUploadTimers: function () {
        if (window.Executioncontrol.uploadProcessingTimer) {
            clearTimeout(window.Executioncontrol.uploadProcessingTimer);
            window.Executioncontrol.uploadProcessingTimer = null;
        }
    },

    setValidateState: function (state) {
        window.Executioncontrol.validateState = state;
        window.Executioncontrol.redrawNow();
    },

    pushFieldToYaml: function (key, value) {
        let yamlObject = {};
        try {
            yamlObject = jsyaml.load(window.Executioncontrol.yamlContent) || {};
        } catch (err) {
            window.Executioncontrol.updateStatus(window.Executioncontrol.renderYamlError(err), 'danger');
            return;
        }

        yamlObject[key] = value;
        window.Executioncontrol.yamlContent = jsyaml.dump(yamlObject);
        window.Executioncontrol.updateDisplay();
        window.Executioncontrol.redrawNow();
    },

    /* ----- YAML validation ----- */

    validateYamlAsync: function () {
        window.Executioncontrol.setValidateState('validating');

        // yield so spinner/label paints before parsing
        setTimeout(() => {
            window.Executioncontrol.validateYamlInternal({ quiet: false });
            window.Executioncontrol.setValidateState('idle');
        }, 0);
    },

    validateYamlInternal: function ({ quiet }) {
        const text = (window.Executioncontrol.yamlContent || '').trim();

        if (!text) {
            window.Executioncontrol.lastYamlOk = null;
            if (!quiet) window.Executioncontrol.updateStatus('YAML is empty.', 'info');
            return false;
        }

        try {
            jsyaml.load(text);
            window.Executioncontrol.lastYamlOk = true;
            if (!quiet) window.Executioncontrol.updateStatus('✅ YAML looks valid.', 'success');
            return true;
        } catch (err) {
            window.Executioncontrol.lastYamlOk = false;
            window.Executioncontrol.updateStatus(window.Executioncontrol.renderYamlError(err), 'danger');
            return false;
        }
    },

    formatYamlError: function (err) {
        const mark = err && err.mark ? err.mark : null;
        const msg = err && err.message ? err.message : String(err || 'YAML parse error');

        if (!mark) return msg;

        const line = (mark.line ?? 0) + 1;
        const col = (mark.column ?? 0) + 1;

        const src = window.Executioncontrol.yamlContent || '';
        const lines = src.split('\n');
        const from = Math.max(0, (mark.line ?? 0) - 2);
        const to = Math.min(lines.length, (mark.line ?? 0) + 3);

        const snippet = lines.slice(from, to).map((l, idx) => {
            const n = from + idx + 1;
            const caret = (n === line)
                ? `\n${' '.repeat(String(n).length + 2 + (col - 1))}^`
                : '';
            return `${n}: ${l}${caret}`;
        }).join('\n');

        return `YAML error at line ${line}, col ${col}: ${msg}\n\n${snippet}`;
    },

    renderYamlError: function (err) {
        const formatted = window.Executioncontrol.formatYamlError(err);
        return m('div', { class: 'status-content' }, [
            m('div', { class: 'status-title' }, 'YAML validation failed'),
            m('pre', { class: 'status-pre' }, formatted)
        ]);
    },

    /* ----- Import helpers ----- */

    importFromEtherpad: function (padID) {
        const apiKey = __ETHERPAD_API_KEY__;
        const etherpadServer = __ETHERPAD_SERVER__;
        const apiURL = `https://${etherpadServer}/api/1/getText?apikey=${apiKey}&padID=${padID}`;

        m.request({
            method: 'GET',
            config: xhr => { xhr.withCredentials = true; },
            url: apiURL
        })
        .then((response) => {
            if (response.data && response.data.text) {
                window.Executioncontrol.yamlContent = response.data.text;
                window.Executioncontrol.updateDisplay();
                window.Executioncontrol.redrawNow();
                alert('YAML content imported successfully!');
            } else {
                alert('Failed to fetch content. Please check the pad ID or server configuration.');
            }
        })
        .catch((error) => {
            console.error('Error importing from Etherpad:', error);
            alert('An error occurred while fetching the content.');
        });
    },

    importFromSchedy: function (hookID) {
        const schedyServer = __SCHEDY_SERVER__;
        const apiURL = `https://${schedyServer}/api/1.0/hook_runs/${hookID}/artifacts/input`;

        m.request({ method: 'GET', url: apiURL })
        .then((response) => {
            if (response) {
                window.Executioncontrol.yamlContent = response;
                window.Executioncontrol.updateDisplay();
                window.Executioncontrol.redrawNow();
                alert('YAML content imported successfully!');
            } else {
                alert('Failed to fetch content. Please check the hook ID or server configuration.');
            }
        })
        .catch((error) => {
            console.error('Error importing from Schedy:', error);
            alert('An error occurred while fetching the content.');
        });
    },

    /* ----- Upload + error parsing ----- */

    parseUploadErrorPayload: function (response) {
        const data = response && response.response;
        if (!data) return null;

        if (typeof data === 'object') return data;

        if (typeof data === 'string') {
            try { return JSON.parse(data); }
            catch (_) { return { error: data }; }
        }

        return { error: String(data) };
    },

    trimLongText: function (s, maxLen) {
        if (!s) return '';
        const str = String(s);
        if (str.length <= maxLen) return str;
        return str.slice(0, maxLen) + `\n…(trimmed, total ${str.length} chars)`;
    },

    renderUploadError: function (payload) {
        const errTitle = payload.error || 'Execution creation failed';
        const exitCode = payload.hook_exit_code;
        const hookId = payload.hook_run_id;

        const hookUrl = hookId
            ? `https://${__SCHEDY_SERVER__}/a/?show=hook_run&hook_run_id=${hookId}`
            : null;

        const hookErr = payload.hook_error
            ? window.Executioncontrol.trimLongText(payload.hook_error, 8000)
            : '';

        return m('div', { class: 'status-content' }, [
            m('div', { class: 'status-title' }, errTitle),

            hookUrl ? m('div', { class: 'status-rowline' }, [
                m('span', { class: 'status-label' }, 'Hook run: '),
                m('a', { href: hookUrl, target: '_blank', rel: 'noopener noreferrer' }, `#${hookId}`)
            ]) : null,

            (exitCode !== undefined && exitCode !== null) ? m('div', { class: 'status-rowline' }, [
                m('span', { class: 'status-label' }, 'Exit code: '),
                m('span', {}, String(exitCode))
            ]) : null,

            hookErr ? m('details', { class: 'status-details', open: false }, [
                m('summary', { class: 'status-summary' }, 'Show hook error log'),
                m('pre', { class: 'status-pre' }, hookErr)
            ]) : null
        ]);
    },

    uploadYaml: function () {
        window.Executioncontrol.clearUploadTimers();

        const ok = window.Executioncontrol.validateYamlInternal({ quiet: true });
        if (!ok) return;

        let bodyObj;
        try {
            bodyObj = jsyaml.load(window.Executioncontrol.yamlContent);
        } catch (err) {
            window.Executioncontrol.updateStatus(window.Executioncontrol.renderYamlError(err), 'danger');
            return;
        }

        const PROCESSING_AFTER_MS = 3000;
        const TIMEOUT_MS = 60000;

        m.request({
            method: 'POST',
            serialize: jsyaml.dump,
            url: '/executions/create/podman-auto.rb',
            body: bodyObj,
            config: function (xhr) {
                xhr.timeout = TIMEOUT_MS;

                xhr.onloadstart = function () {
                    window.Executioncontrol.setUploadState('uploading');
                    window.Executioncontrol.updateStatus('Uploading…', 'info');

                    window.Executioncontrol.clearUploadTimers();
                    window.Executioncontrol.uploadProcessingTimer = setTimeout(() => {
                        if (window.Executioncontrol.uploadState === 'uploading') {
                            window.Executioncontrol.setUploadState('processing');
                            window.Executioncontrol.updateStatus('Processing…', 'info');
                        }
                    }, PROCESSING_AFTER_MS);
                };

                xhr.ontimeout = function () {
                    window.Executioncontrol.clearUploadTimers();
                    window.Executioncontrol.setUploadState('idle');
                    window.Executioncontrol.updateStatus('❌ Request timed out after 60s.', 'danger');
                };

                xhr.onerror = function () {
                    window.Executioncontrol.clearUploadTimers();
                    window.Executioncontrol.setUploadState('idle');
                    window.Executioncontrol.updateStatus('❌ Network error while uploading.', 'danger');
                };
            }
        })
        .then((response) => {
            console.log(response && response.data);
            window.Executioncontrol.clearUploadTimers();
            window.Executioncontrol.setUploadState('idle');
            window.Executioncontrol.updateStatus('✅ Success!', 'success');
        })
        .catch((response) => {
            console.log(response && response.response);

            window.Executioncontrol.clearUploadTimers();
            window.Executioncontrol.setUploadState('idle');

            const payload = window.Executioncontrol.parseUploadErrorPayload(response);
            if (payload) {
                window.Executioncontrol.updateStatus(window.Executioncontrol.renderUploadError(payload), 'danger');
            } else {
                window.Executioncontrol.updateStatus('❌ Error!', 'danger');
            }
        });
    }
};
