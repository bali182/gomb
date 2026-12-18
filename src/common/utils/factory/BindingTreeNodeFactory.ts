import type { BindingAccessorSchema } from '../../schemas/accessors'
import type { AssemblySchema } from '../../schemas/subProject'
import type { BindingTreeNodeFactorySchema } from '../../schemas/treeNodeFactory'
import type { BindingTreeItemNodeSchema, BindingTreeRootNodeSchema } from '../../schemas/treeNodes'
import { accessors } from '../accessors'
import { treeNodeIdFactory } from './treeIdFactory'

export class BindingTreeNodeFactory implements BindingTreeNodeFactorySchema {
  private readonly accessor: BindingAccessorSchema

  constructor(assembly: AssemblySchema) {
    this.accessor = accessors.assembly(assembly).binding
  }

  public root(): BindingTreeRootNodeSchema {
    return {
      kind: 'binding-tree-root',
      id: treeNodeIdFactory.bindings.root(),
      children: this.accessor.bindings().map((binding) => this.binding(binding.id)),
    }
  }

  public binding(bindingId: string): BindingTreeItemNodeSchema {
    const binding = this.accessor.byId(bindingId)
    return {
      kind: 'binding',
      id: treeNodeIdFactory.bindings.binding(binding),
      binding,
    }
  }
}
