# MyConstructionManager Plugin System

## Overview

The MyConstructionManager plugin system allows third-party developers (including downstream consumers like `0NEX/0NEX-ProjectManager`) to extend the core application without modifying the source code. Plugins are discovered automatically at runtime and can add new features, modify behavior, or integrate with external systems.

## Plugin Architecture

### Plugin Discovery

Plugins are discovered automatically at application startup from the `plugins/` directory. Each plugin is a Python package (directory with `__init__.py`) that exports a `PLUGIN` variable containing a `PluginInfo` instance.

### Plugin Structure

```
plugins/
├── my_plugin/
│   ├── __init__.py          # Exports PLUGIN variable
    └── plugin.py            # Plugin implementation
```

### Plugin Interface

All plugins must implement the `PluginBase` interface:

```python
from plugins import PluginBase, PluginManifest

class MyPlugin(PluginBase):
    def __init__(self):
        self.manifest = PluginManifest(
            name="my-plugin",
            version="1.0.0",
            description="My custom plugin",
            author="My Company",
            api_version="1.0",
        )

    def register(self, app):
        """Register plugin with the application."""
        pass

    def on_startup(self, app):
        """Called after all plugins are registered."""
        pass
```

### Plugin Manifest

Each plugin must declare a `PluginManifest` with:
- `name`: Unique plugin name
- `version`: Plugin version (semver)
- `description`: Human-readable description
- `author`: Author name/organization
- `api_version`: API version compatibility

## Example Plugin

See `examples/hello_world_plugin/` for a complete example plugin.

## Plugin Loading Order

Plugins are loaded in alphabetical order by directory name. If order matters, prefix directory names with numbers (e.g., `01_core`, `02_my_plugin`).

## Security

Plugins run with the same privileges as the host application. Only install plugins from trusted sources.
