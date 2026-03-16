import m from 'mithril';
import jsyaml from './js-yaml';

// Component for the header section
const Header = {
    view: function () {
        return m('div', { class: 'header-area' }, [
            m('div.header-top', [
                m('h2', {}, 'Resource Control')
            ]),
            m('div.header-bottom', [
                m('p', { class: 'bd-lead' }, "This page allows users to control resources on Schedy test stations. For further information, please check documentation in the project Gitlab.")
            ])
        ]);
    }
};

const ResourceInformation = {
    view: function () {
        return m('div', { class: 'display-area' }, [
            m('h2', {style: {"text-align": 'center',"margin-top":"revert"}}, 'Resource Preview'),
            m('div', { class: 'resource-raw-sql' }),
            m('div', { class: 'resource-image-container' }),[
                m(ImagePreview)
            ]
        ]);
    }
};


const ImagePreview = {
    view: function () {
        m('img',{class: 'resource-image'},resource.image_link)
    }
};


const EndpointInformation = {
    view: function () {
        return m('h2', {style: {"text-align": 'center',"margin-top":"revert"}}, 'Current Endpoints'),
        resource.endpoints.map(endpoint =>
            m(EndpointControl, {
                label: endpoint.name,
                path: endpoint.path,
                last_updated_at : endpoint.last_updated_at
            })
        )
        m('div', {})
    }
};

const EndpointControl = {
    view: function (vnode) {
        const { label, path, last_updated_at } = vnode.attrs;
        return m('div', { class: 'endpoint' }, [
            m('h3', label),
            m('p', `Path: ${path}`),
            m('p', `Last Updated: ${last_updated_at}`)
        ]);
    }
};

const DescriptionControl = {
    view: function () {
        m('div', {})
    }
};


const ResourceHistory = {
    view: function () {
        m('div', {})
    }
};

window.Resourcecontrol = {
    oninit: function () {
        try {

        }
        catch(e) {

        }
        window.Resourcecontrol.updateDisplay();
    },
    view: function () {
        return m('div', { class: 'container-area' }, [
            m(Header),
            m('div', { class: 'main-content' }, [
                m('div', { class: 'column-left' }, [
                    m(ResourceInformation),
                    m(ImagePreview),
                    m(EndpointInformation),
                    m(DescriptionControl)
                ]),
                m('div', { class: 'column-right' }, [
                    m(ResourceHistory)
                ]),
            ]),
        ]);
    },
    updateDisplay: function () {
        console.log('update display on rx');
        m.redraw()
    },

    yamlContent: '',
    modalMessage: '',
    isModalVisible: false,
    isSpinnerVisible: false, // State to manage spinner visibility
    status: { message: '', type: '' },

    toggleSpinner: function () {
        this.isSpinnerVisible = !this.isSpinnerVisible;
        m.redraw(); // Redraw the Mithril components to reflect changes
    },
     pushFieldToYaml: function (key, value) {
        let yamlObject = {};
        try {
            yamlObject = jsyaml.load(window.Resourcecontrol.yamlContent) || {};
        } catch (err) {
            console.error('Error parsing YAML:', err);
        }

        yamlObject[key] = value; // Update or add the key-value pair
        window.Resourcecontrol.yamlContent = jsyaml.dump(yamlObject); // Convert back to YAML
        window.Resourcecontrol.updateDisplay(); // Update the display
    },


    updateStatus: function (message, type) {
        window.Resourcecontrol.status.message = message;
        window.Resourcecontrol.status.type = type; // 'success', 'info', 'warning', 'danger'
        m.redraw(); // Trigger UI update
    },

};
